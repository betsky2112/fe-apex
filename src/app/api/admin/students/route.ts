import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/server/db';
import { requireRole } from '@/server/auth';
import { handleApiError } from '@/server/http';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';

export async function GET(request: NextRequest) {
  try {
    const auth = await requireRole(request, ['ADMIN']);
    if ('response' in auth) return auth.response;

    const requestedStudentId = request.nextUrl.searchParams.get('studentId');

    const students = await prisma.user.findMany({
      where: { role: 'STUDENT' },
      select: {
        id: true,
        fullName: true,
        email: true,
        tier: true,
        targetUniversity: true,
        targetMajor: true,
        createdAt: true,
        _count: {
          select: {
            diagnosticRuns: true,
            fsrsCards: true,
          },
        },
      },
      orderBy: { createdAt: 'asc' },
    });

    if (students.length === 0) {
      return NextResponse.json({
        success: true,
        students: [],
        selectedStudent: null,
        monitoring: {
          totalSimulationsTaken: 0,
          completedSessions: 0,
          recentSessions: [],
          latestSession: null,
          errorVaultSummary: {
            totalCardsEnqueued: 0,
            fatalBlindspotsCount: 0,
            luckyGuessesCount: 0,
            fatalBlindspotsList: [],
            luckyGuessesList: [],
          },
        },
      });
    }

    const selectedStudent =
      (requestedStudentId && students.find((s) => s.id === requestedStudentId)) || students[0];

    const [dbSessions, dbCards] = await Promise.all([
      prisma.diagnosticSession.findMany({
        where: { userId: selectedStudent.id },
        orderBy: { startedAt: 'desc' },
        take: 20,
      }),
      prisma.fSRSCard.findMany({
        where: { userId: selectedStudent.id },
        include: { question: true },
        orderBy: [{ isFatalBlindspot: 'desc' }, { updatedAt: 'desc' }],
      }),
    ]);

    const mappedSessions = dbSessions.map((ds) => {
      const qIds = Array.isArray(ds.questionIds) ? ds.questionIds : [];
      return {
        sessionId: ds.id,
        packageCode: ds.packageCode,
        examMode: ds.examMode,
        startedAt: ds.startedAt.toISOString(),
        completedAt: ds.completedAt?.toISOString() || null,
        isCompleted: ds.status === 'COMPLETED',
        totalQuestions: qIds.length,
        result:
          ds.status === 'COMPLETED' && ds.totalIrtScore !== null
            ? {
                totalIrtScore: ds.totalIrtScore,
                theta: ds.theta ?? 0,
                accuracy: ds.accuracyPercentage ?? 0,
                subtestBreakdown: ds.subtestScores || {},
                metacognition: ds.metacognition || null,
                pacing: ds.pacing || null,
              }
            : null,
      };
    });

    const vaultCards = dbCards.map((c) => ({
      questionId: c.questionId,
      subtest: c.question.subtest,
      topic: c.question.topic,
      errorCategory: c.errorCategory,
      isFatalBlindspot: c.isFatalBlindspot,
      isLuckyGuess: c.isLuckyGuess,
      stability: c.stability,
      difficulty: c.difficulty,
      reps: c.reps,
    }));

    const fatalBlindspotsList = vaultCards.filter((c) => c.isFatalBlindspot);
    const luckyGuessesList = vaultCards.filter((c) => c.isLuckyGuess);

    return NextResponse.json({
      success: true,
      students: students.map((s) => ({
        id: s.id,
        fullName: s.fullName,
        email: s.email,
        tier: s.tier,
        targetUniversity: s.targetUniversity || 'Belum ditentukan',
        targetMajor: s.targetMajor || 'Belum ditentukan',
        sessionsCount: s._count.diagnosticRuns,
        vaultCount: s._count.fsrsCards,
      })),
      selectedStudent: {
        id: selectedStudent.id,
        fullName: selectedStudent.fullName,
        email: selectedStudent.email,
        tier: selectedStudent.tier,
        targetUniversity: selectedStudent.targetUniversity || 'Belum ditentukan',
        targetMajor: selectedStudent.targetMajor || 'Belum ditentukan',
      },
      monitoring: {
        totalSimulationsTaken: mappedSessions.length,
        completedSessions: mappedSessions.filter((s) => s.isCompleted).length,
        recentSessions: mappedSessions,
        latestSession: mappedSessions[0] || null,
        errorVaultSummary: {
          totalCardsEnqueued: vaultCards.length,
          fatalBlindspotsCount: fatalBlindspotsList.length,
          luckyGuessesCount: luckyGuessesList.length,
          fatalBlindspotsList,
          luckyGuessesList,
        },
      },
    });
  } catch (err) {
    return handleApiError(err);
  }
}
