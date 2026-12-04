import { NextRequest, NextResponse } from 'next/server';
import { CardState as PrismaCardState } from '@prisma/client';
import { prisma } from '@/server/db';
import { requireAuth } from '@/server/auth';
import { handleApiError } from '@/server/http';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';

function toNumericState(state: PrismaCardState): number {
  switch (state) {
    case 'LEARNING':
      return 1;
    case 'REVIEW':
      return 2;
    case 'RELEARNING':
      return 3;
    case 'NEW':
    default:
      return 0;
  }
}

export async function GET(request: NextRequest) {
  try {
    const auth = await requireAuth(request);
    if ('response' in auth) return auth.response;

    const filterParam = request.nextUrl.searchParams.get('filter') || 'due';

    const dbCards = await prisma.fSRSCard.findMany({
      where: { userId: auth.user.id },
      include: { question: true },
      orderBy: [{ isFatalBlindspot: 'desc' }, { due: 'asc' }],
    });

    const nowMs = Date.now();
    const mapped = dbCards.map((c) => ({
      id: c.id,
      userId: c.userId,
      questionId: c.questionId,
      question: {
        id: c.question.id,
        subtest: c.question.subtest,
        topic: c.question.topic,
        subtopic: c.question.subtopic,
        promptHtml: c.question.promptHtml,
        options: c.question.options,
        correctAnswer: c.question.correctAnswer,
        explanationHtml: c.question.explanationHtml,
      },
      stability: c.stability,
      difficulty: c.difficulty,
      due: c.due.toISOString(),
      reps: c.reps,
      lapses: c.lapses,
      state: toNumericState(c.state),
      lastReview: c.lastReview ? c.lastReview.toISOString() : null,
      errorCategory: c.errorCategory,
      isFatalBlindspot: c.isFatalBlindspot,
      isLuckyGuess: c.isLuckyGuess,
    }));

    const dueCards = mapped.filter((c) => new Date(c.due).getTime() <= nowMs);
    const returnedCards = filterParam === 'all' ? mapped : dueCards;

    return NextResponse.json({
      success: true,
      filter: filterParam,
      count: returnedCards.length,
      dueCount: dueCards.length,
      totalCount: mapped.length,
      cards: returnedCards,
    });
  } catch (err) {
    return handleApiError(err);
  }
}
