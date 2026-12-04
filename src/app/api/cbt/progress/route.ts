import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/server/db';
import { requireAuth } from '@/server/auth';
import { handleApiError } from '@/server/http';
import { calculateLearnerLevel, calculateStudyStreak } from '@/server/engines/streak';
import { buildTargetEvaluation } from '@/server/engines/ptn';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';

export async function GET(request: NextRequest) {
  try {
    const auth = await requireAuth(request);
    if ('response' in auth) return auth.response;

    const [completedSessions, fsrsCards, primaryTargetRow] = await Promise.all([
      prisma.diagnosticSession.findMany({
        where: { userId: auth.user.id, status: 'COMPLETED' },
        orderBy: { completedAt: 'asc' },
        select: {
          id: true,
          packageCode: true,
          examMode: true,
          totalIrtScore: true,
          theta: true,
          accuracyPercentage: true,
          completedAt: true,
          startedAt: true,
          questionIds: true,
        },
      }),
      prisma.fSRSCard.findMany({
        where: { userId: auth.user.id },
        select: { lastReview: true, reps: true },
      }),
      prisma.userPTNTarget.findFirst({
        where: { userId: auth.user.id },
        orderBy: { preference: 'asc' },
        include: { ptnProgram: true },
      }),
    ]);

    const sessionDates: Date[] = completedSessions.map(
      (s) => s.completedAt || s.startedAt
    );
    const reviewDates: Date[] = fsrsCards
      .map((c) => c.lastReview)
      .filter((d): d is Date => d instanceof Date);

    const streak = calculateStudyStreak([...sessionDates, ...reviewDates]);
    const totalFsrsReps = fsrsCards.reduce((sum, card) => sum + Math.max(0, card.reps), 0);
    const totalXp =
      completedSessions.length * 50 + totalFsrsReps * 10 + streak.currentStreak * 15;
    const levelInfo = calculateLearnerLevel(totalXp);

    const sessionHistory = completedSessions.slice(-15).map((s) => ({
      sessionId: s.id,
      packageCode: s.packageCode,
      examMode: s.examMode,
      totalIrtScore: Math.round(s.totalIrtScore ?? 550),
      theta: s.theta ?? 0,
      accuracyPercentage: s.accuracyPercentage ?? 0,
      totalQuestions: Array.isArray(s.questionIds) ? s.questionIds.length : 0,
      completedAt: (s.completedAt || s.startedAt).toISOString(),
    }));

    const latestIrtScore =
      completedSessions.length > 0
        ? Math.round(completedSessions[completedSessions.length - 1].totalIrtScore ?? 550)
        : null;

    const primaryTarget = buildTargetEvaluation({
      program: primaryTargetRow?.ptnProgram,
      customUniversity: auth.user.targetUniversity,
      customMajor: auth.user.targetMajor,
      latestIrtScore,
    });

    return NextResponse.json({
      success: true,
      streak,
      levelInfo,
      completedSessionsCount: completedSessions.length,
      sessionHistory,
      primaryTarget,
    });
  } catch (err) {
    return handleApiError(err);
  }
}
