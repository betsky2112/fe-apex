import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/server/db';
import { requireAuth } from '@/server/auth';
import { handleApiError } from '@/server/http';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';

const SUBTEST_KEYS = [
  'PENALARAN_UMUM',
  'PENGETAHUAN_KUANTITATIF',
  'PENALARAN_MATEMATIKA',
  'PEMAHAMAN_BACAAN_MENULIS',
  'PENGETAHUAN_PEMAHAMAN_UMUM',
  'LITERASI_INDONESIA',
  'LITERASI_INGGRIS',
] as const;

export async function GET(request: NextRequest) {
  try {
    const auth = await requireAuth(request);
    if ('response' in auth) return auth.response;

    const [records, latestCompleted, completedCount, vaultCount] = await Promise.all([
      prisma.userKnowledgeState.findMany({
        where: { userId: auth.user.id },
      }),
      prisma.diagnosticSession.findFirst({
        where: { userId: auth.user.id, status: 'COMPLETED' },
        orderBy: { completedAt: 'desc' },
      }),
      prisma.diagnosticSession.count({
        where: { userId: auth.user.id, status: 'COMPLETED' },
      }),
      prisma.fSRSCard.count({
        where: { userId: auth.user.id },
      }),
    ]);

    const radarData: Record<string, { masteryPercentage: number | null; assessedCount: number }> =
      {};

    for (const subKey of SUBTEST_KEYS) {
      const matched = records.filter((r) => r.subtest === subKey);
      if (matched.length > 0) {
        const avgMastery =
          matched.reduce((acc, item) => acc + item.masteryScore, 0) / matched.length;
        radarData[subKey] = {
          masteryPercentage: Math.round(avgMastery * 100),
          assessedCount: matched.length,
        };
      } else {
        radarData[subKey] = {
          masteryPercentage: null,
          assessedCount: 0,
        };
      }
    }

    const questionIds = Array.isArray(latestCompleted?.questionIds)
      ? latestCompleted.questionIds
      : [];

    return NextResponse.json({
      success: true,
      userId: auth.user.id,
      completedSessionsCount: completedCount,
      radar: radarData,
      latestSession: latestCompleted
        ? {
            sessionId: latestCompleted.id,
            totalIrtScore: latestCompleted.totalIrtScore,
            theta: latestCompleted.theta,
            standardError: latestCompleted.standardError,
            totalItems: questionIds.length,
            accuracyPercentage: latestCompleted.accuracyPercentage,
            subtestBreakdown: latestCompleted.subtestScores,
            vaultItemsEnqueued: vaultCount,
            completedAt: latestCompleted.completedAt?.toISOString() || null,
          }
        : null,
      calculatedAt: new Date().toISOString(),
    });
  } catch (err) {
    return handleApiError(err);
  }
}
