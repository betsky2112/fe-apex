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

    const [totalQuestions, totalPtnPrograms, totalUsers, totalActiveSessions, subGroups] =
      await Promise.all([
        prisma.question.count(),
        prisma.pTNProgram.count(),
        prisma.user.count(),
        prisma.diagnosticSession.count(),
        prisma.question.groupBy({
          by: ['subtest'],
          _count: { id: true },
        }),
      ]);

    const subtestBreakdown: Record<string, number> = {};
    for (const g of subGroups) {
      subtestBreakdown[g.subtest] = g._count.id;
    }

    return NextResponse.json({
      success: true,
      stats: {
        totalQuestions,
        totalPtnPrograms,
        totalUsers,
        totalActiveSessions,
        subtestBreakdown,
        databaseStatus: 'CONNECTED',
        databaseProvider: 'Supabase PostgreSQL',
      },
    });
  } catch (err) {
    return handleApiError(err);
  }
}
