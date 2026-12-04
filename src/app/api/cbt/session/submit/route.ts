import { NextRequest, NextResponse } from 'next/server';
import { CardState as PrismaCardState, Prisma, SubtestType } from '@prisma/client';
import { z } from 'zod';
import { prisma } from '@/server/db';
import { requireAuth } from '@/server/auth';
import { handleApiError } from '@/server/http';
import { estimateThetaMAP, IrtItemResponse } from '@/server/engines/irt';
import { CardRecord, CardState, FsrsScheduler, Rating } from '@/server/engines/fsrs';
import { buildTargetEvaluation } from '@/server/engines/ptn';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';

const answerEntrySchema = z.object({
  response: z.string(),
  timeSpentSec: z.number().min(0),
  confidence: z.enum(['HIGH', 'MEDIUM', 'LOW']).optional(),
});

const submitSchema = z.object({
  sessionId: z.string().min(1),
  answers: z.record(answerEntrySchema).optional(),
});

type AnswerEntry = z.infer<typeof answerEntrySchema>;

const scheduler = new FsrsScheduler();

function toNumericState(state: PrismaCardState): CardState {
  switch (state) {
    case 'LEARNING':
      return CardState.Learning;
    case 'REVIEW':
      return CardState.Review;
    case 'RELEARNING':
      return CardState.Relearning;
    case 'NEW':
    default:
      return CardState.New;
  }
}

function toPrismaState(state: CardState): PrismaCardState {
  switch (state) {
    case CardState.Learning:
      return 'LEARNING';
    case CardState.Review:
      return 'REVIEW';
    case CardState.Relearning:
      return 'RELEARNING';
    case CardState.New:
    default:
      return 'NEW';
  }
}

export async function POST(request: NextRequest) {
  try {
    const auth = await requireAuth(request);
    if ('response' in auth) return auth.response;

    const rawBody: unknown = await request.json();
    const body = submitSchema.parse(rawBody);

    const session = await prisma.diagnosticSession.findFirst({
      where: { id: body.sessionId, userId: auth.user.id },
    });

    if (!session) {
      return NextResponse.json(
        { success: false, message: 'Sesi ujian tidak ditemukan.' },
        { status: 404 }
      );
    }

    if (session.status === 'COMPLETED') {
      return NextResponse.json(
        {
          success: false,
          message: 'Sesi ujian ini telah diserahkan sebelumnya dan tidak dapat diserahkan ulang.',
        },
        { status: 400 }
      );
    }

    const now = new Date();
    const hardDeadlineMs = session.startedAt.getTime() + session.durationSeconds * 1000 + 60_000;
    const isLateSubmission = now.getTime() > hardDeadlineMs;
    if (isLateSubmission) {
      console.warn(`Sesi CBT ${session.id} diserahkan melebihi batas waktu resmi.`);
    }

    const draftAnswers =
      session.draftAnswers && typeof session.draftAnswers === 'object' && !Array.isArray(session.draftAnswers)
        ? (session.draftAnswers as Record<string, AnswerEntry>)
        : {};

    const finalAnswers: Record<string, AnswerEntry> = {
      ...draftAnswers,
      ...(body.answers || {}),
    };

    const sessionQuestionIds = Array.isArray(session.questionIds)
      ? (session.questionIds.filter((id): id is string => typeof id === 'string'))
      : [];

    const dbQuestions = await prisma.question.findMany({
      where: sessionQuestionIds.length > 0 ? { id: { in: sessionQuestionIds } } : undefined,
    });

    // Preserve original session presentation order if available
    const qMap = new Map(dbQuestions.map((q) => [q.id, q]));
    const questionsToEvaluate =
      sessionQuestionIds.length > 0
        ? sessionQuestionIds
            .map((id) => qMap.get(id))
            .filter((q): q is NonNullable<typeof q> => Boolean(q))
        : dbQuestions;

    if (questionsToEvaluate.length === 0) {
      return NextResponse.json(
        { success: false, message: 'Tidak ada butir soal yang dapat dievaluasi pada sesi ini.' },
        { status: 400 }
      );
    }

    // Load existing FSRS cards & knowledge states in batch (avoid N+1 queries)
    const evalQuestionIds = questionsToEvaluate.map((q) => q.id);
    const [existingCards, existingKnowledgeStates, telemetryViolations, primaryTargetRow] =
      await Promise.all([
        prisma.fSRSCard.findMany({
          where: {
            userId: auth.user.id,
            questionId: { in: evalQuestionIds },
          },
        }),
        prisma.userKnowledgeState.findMany({
          where: { userId: auth.user.id },
        }),
        prisma.cbtTelemetryLog.count({
          where: {
            sessionId: session.id,
            eventType: { not: 'HEARTBEAT_SYNC' },
          },
        }),
        prisma.userPTNTarget.findFirst({
          where: { userId: auth.user.id },
          orderBy: { preference: 'asc' },
          include: { ptnProgram: true },
        }),
      ]);

    const existingCardMap = new Map(existingCards.map((c) => [c.questionId, c]));
    const existingKnowledgeMap = new Map(
      existingKnowledgeStates.map((k) => [`${k.subtest}:${k.subtopic}`, k])
    );

    const responsesForIrt: IrtItemResponse[] = [];
    const subtestGroups: Record<
      string,
      { correct: number; total: number; responses: IrtItemResponse[] }
    > = {};
    const wrongQuestionIds: string[] = [];
    const fatalBlindspots: { questionId: string; subtest: string; topic: string }[] = [];
    const luckyGuesses: { questionId: string; subtest: string; topic: string }[] = [];

    let solidMasteryCount = 0;
    let recognizedGapsCount = 0;
    let totalTimeSpent = 0;
    let rushGuessesCount = 0;
    let freezeQuestionsCount = 0;
    let brierDiffSum = 0;
    let confidenceSum = 0;

    const answersToInsert: Prisma.SessionAnswerCreateManyInput[] = [];
    const fsrsUpserts: {
      questionId: string;
      record: CardRecord;
      errorCategory: string;
      isFatalBlindspot: boolean;
      isLuckyGuess: boolean;
      userLastResponse: string;
    }[] = [];

    const evaluatedQuestions = questionsToEvaluate.map((q) => {
      const userAnswerObj = finalAnswers[q.id];
      const userResponse = userAnswerObj ? userAnswerObj.response : '';
      const timeSpent = userAnswerObj ? Math.round(userAnswerObj.timeSpentSec) : 0;
      const confidence = userAnswerObj?.confidence || 'MEDIUM';
      const isCorrect =
        userResponse.trim() !== '' &&
        userResponse.trim().toUpperCase() === q.correctAnswer.trim().toUpperCase();

      totalTimeSpent += timeSpent;
      if (timeSpent < 15 && userResponse.trim() !== '') rushGuessesCount++;
      if (timeSpent > 90) freezeQuestionsCount++;

      const confNum = confidence === 'HIGH' ? 1.0 : confidence === 'LOW' ? 0.4 : 0.7;
      confidenceSum += confNum;
      brierDiffSum += Math.pow(confNum - (isCorrect ? 1.0 : 0.0), 2);

      const irtResp: IrtItemResponse = {
        item: {
          id: q.id,
          discriminationA: q.discriminationA,
          difficultyIrtB: q.difficultyIrtB,
          guessingC: q.guessingC,
        },
        isCorrect,
      };
      responsesForIrt.push(irtResp);

      if (!subtestGroups[q.subtest]) {
        subtestGroups[q.subtest] = { correct: 0, total: 0, responses: [] };
      }
      subtestGroups[q.subtest].total++;
      subtestGroups[q.subtest].responses.push(irtResp);

      const isFatalBlindspot = !isCorrect && confidence === 'HIGH';
      const isLuckyGuess = isCorrect && confidence === 'LOW';

      const prevCard = existingCardMap.get(q.id);
      const baseCard: CardRecord = prevCard
        ? {
            due: prevCard.due,
            stability: prevCard.stability,
            difficulty: prevCard.difficulty,
            elapsedDays: 0,
            scheduledDays: 1,
            reps: prevCard.reps,
            lapses: prevCard.lapses,
            state: toNumericState(prevCard.state),
            lastReview: prevCard.lastReview || undefined,
          }
        : scheduler.createCard(now);

      if (isCorrect) {
        subtestGroups[q.subtest].correct++;
        if (isLuckyGuess) {
          luckyGuesses.push({ questionId: q.id, subtest: q.subtest, topic: q.topic });
          const updatedCard = scheduler.review(baseCard, Rating.Hard, now);
          fsrsUpserts.push({
            questionId: q.id,
            record: updatedCard,
            errorCategory: 'LUCKY_GUESS',
            isFatalBlindspot: false,
            isLuckyGuess: true,
            userLastResponse: userResponse,
          });
        } else {
          solidMasteryCount++;
        }
      } else {
        wrongQuestionIds.push(q.id);
        if (isFatalBlindspot) {
          fatalBlindspots.push({ questionId: q.id, subtest: q.subtest, topic: q.topic });
          const updatedCard = scheduler.review(baseCard, Rating.Again, now, {
            isFatalBlindspot: true,
          });
          fsrsUpserts.push({
            questionId: q.id,
            record: updatedCard,
            errorCategory: 'FATAL_BLINDSPOT',
            isFatalBlindspot: true,
            isLuckyGuess: false,
            userLastResponse: userResponse || '-',
          });
        } else {
          recognizedGapsCount++;
          const updatedCard = scheduler.review(baseCard, Rating.Again, now);
          fsrsUpserts.push({
            questionId: q.id,
            record: updatedCard,
            errorCategory: 'CONCEPTUAL',
            isFatalBlindspot: false,
            isLuckyGuess: false,
            userLastResponse: userResponse || '-',
          });
        }
      }

      answersToInsert.push({
        sessionId: session.id,
        questionId: q.id,
        userResponse: userResponse || '-',
        isCorrect,
        timeSpentSec: timeSpent,
        confidence,
        isFatalBlindspot,
        isLuckyGuess,
        errorType: isCorrect ? null : timeSpent > 90 ? 'TIME_MANAGEMENT' : 'CONCEPTUAL',
      });

      return {
        id: q.id,
        subtest: q.subtest,
        topic: q.topic,
        subtopic: q.subtopic,
        questionType: q.questionType,
        promptHtml: q.promptHtml,
        options: q.options as { id: string; text: string }[],
        correctAnswer: q.correctAnswer,
        explanationHtml: q.explanationHtml,
        difficultyIrtB: q.difficultyIrtB,
        userResponse: userResponse || null,
        isCorrect,
        timeSpentSec: timeSpent,
        confidence,
        isFatalBlindspot,
        isLuckyGuess,
      };
    });

    const evalCount = questionsToEvaluate.length || 1;
    const meanBrier = brierDiffSum / evalCount;
    const calibrationScore = Math.max(0, Math.min(100, Math.round((1 - meanBrier) * 100)));
    const avgConfidence = confidenceSum / evalCount;
    const accuracy = responsesForIrt.filter((r) => r.isCorrect).length / evalCount;

    let calibrationLevel: 'EXCELLENT' | 'OVERCONFIDENT' | 'UNDERCONFIDENT' | 'DEVELOPING' =
      'DEVELOPING';
    if (calibrationScore >= 78) {
      calibrationLevel = 'EXCELLENT';
    } else if (avgConfidence > 0.75 && accuracy < 0.55) {
      calibrationLevel = 'OVERCONFIDENT';
    } else if (avgConfidence < 0.55 && accuracy > 0.75) {
      calibrationLevel = 'UNDERCONFIDENT';
    }

    const averageTimeSec = Math.round(totalTimeSpent / evalCount);
    const pacingScore = Math.max(
      20,
      Math.min(100, Math.round(100 - rushGuessesCount * 5 - freezeQuestionsCount * 6))
    );

    const irtResult = estimateThetaMAP(responsesForIrt);
    const accuracyPercentage = Math.round((irtResult.correctItems / irtResult.totalItems) * 100);

    const subtestBreakdown: Record<
      string,
      { score: number; correct: number; total: number; accuracy: number }
    > = {};
    for (const [subtestKey, group] of Object.entries(subtestGroups)) {
      const subtestIrt = estimateThetaMAP(group.responses);
      subtestBreakdown[subtestKey] = {
        score: subtestIrt.standardizedScore,
        correct: group.correct,
        total: group.total,
        accuracy: Math.round((group.correct / group.total) * 100),
      };
    }

    const metacognition = {
      calibrationScore,
      calibrationLevel,
      fatalBlindspots,
      luckyGuesses,
      solidMasteryCount,
      recognizedGapsCount,
    };

    const pacing = {
      averageTimeSec,
      rushGuessesCount,
      freezeQuestionsCount,
      pacingScore,
    };

    // Atomic persistence in Supabase PostgreSQL
    await prisma.$transaction(async (tx) => {
      await tx.diagnosticSession.update({
        where: { id: session.id },
        data: {
          status: 'COMPLETED',
          completedAt: now,
          totalIrtScore: irtResult.standardizedScore,
          theta: irtResult.theta,
          standardError: irtResult.standardError,
          accuracyPercentage,
          subtestScores: subtestBreakdown as unknown as Prisma.InputJsonValue,
          metacognition: metacognition as unknown as Prisma.InputJsonValue,
          pacing: pacing as unknown as Prisma.InputJsonValue,
          draftAnswers: finalAnswers as unknown as Prisma.InputJsonValue,
          isLateSubmission,
        },
      });

      if (answersToInsert.length > 0) {
        await tx.sessionAnswer.createMany({
          data: answersToInsert,
          skipDuplicates: true,
        });
      }

      for (const item of fsrsUpserts) {
        const prismaState = toPrismaState(item.record.state);
        await tx.fSRSCard.upsert({
          where: {
            userId_questionId: {
              userId: auth.user.id,
              questionId: item.questionId,
            },
          },
          create: {
            userId: auth.user.id,
            questionId: item.questionId,
            stability: item.record.stability,
            difficulty: item.record.difficulty,
            due: item.record.due,
            reps: item.record.reps,
            lapses: item.record.lapses,
            state: prismaState,
            lastReview: item.record.lastReview ?? now,
            errorCategory: item.errorCategory,
            isFatalBlindspot: item.isFatalBlindspot,
            isLuckyGuess: item.isLuckyGuess,
            userLastResponse: item.userLastResponse,
          },
          update: {
            stability: item.record.stability,
            difficulty: item.record.difficulty,
            due: item.record.due,
            reps: item.record.reps,
            lapses: item.record.lapses,
            state: prismaState,
            lastReview: item.record.lastReview ?? now,
            errorCategory: item.errorCategory,
            isFatalBlindspot: item.isFatalBlindspot,
            isLuckyGuess: item.isLuckyGuess,
            userLastResponse: item.userLastResponse,
          },
        });
      }

      // Longitudinal moving average per subtest
      for (const [subtestKey, sData] of Object.entries(subtestBreakdown)) {
        const sessionMastery = sData.accuracy / 100;
        const prev = existingKnowledgeMap.get(`${subtestKey}:General Mastery`);
        const updatedMastery = prev
          ? Math.round((0.6 * sessionMastery + 0.4 * prev.masteryScore) * 1000) / 1000
          : sessionMastery;

        await tx.userKnowledgeState.upsert({
          where: {
            userId_subtest_subtopic: {
              userId: auth.user.id,
              subtest: subtestKey as SubtestType,
              subtopic: 'General Mastery',
            },
          },
          create: {
            userId: auth.user.id,
            subtest: subtestKey as SubtestType,
            subtopic: 'General Mastery',
            masteryScore: updatedMastery,
          },
          update: {
            masteryScore: updatedMastery,
          },
        });
      }
    });

    const targetEvaluation = buildTargetEvaluation({
      program: primaryTargetRow?.ptnProgram,
      customUniversity: auth.user.targetUniversity,
      customMajor: auth.user.targetMajor,
      latestIrtScore: irtResult.standardizedScore,
    });

    return NextResponse.json({
      success: true,
      sessionId: session.id,
      completedAt: now.getTime(),
      summary: {
        totalIrtScore: irtResult.standardizedScore,
        theta: irtResult.theta,
        standardError: irtResult.standardError,
        totalItems: irtResult.totalItems,
        correctItems: irtResult.correctItems,
        accuracyPercentage,
        subtestBreakdown,
        vaultItemsEnqueued: wrongQuestionIds.length + luckyGuesses.length,
        metacognition,
        pacing,
        telemetryViolations,
        isLateSubmission,
        targetEvaluation,
      },
      evaluatedQuestions,
    });
  } catch (err) {
    return handleApiError(err);
  }
}
