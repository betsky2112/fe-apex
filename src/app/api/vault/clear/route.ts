import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/server/db';
import { requireAuth } from '@/server/auth';
import { handleApiError } from '@/server/http';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';

export async function POST(request: NextRequest) {
  try {
    const auth = await requireAuth(request);
    if ('response' in auth) return auth.response;

    const deleted = await prisma.fSRSCard.deleteMany({
      where: { userId: auth.user.id },
    });

    return NextResponse.json({
      success: true,
      message: 'Buku Dosa akun Anda telah dibersihkan menjadi lembaran bersih (0 butir).',
      deletedDbCount: deleted.count,
    });
  } catch (err) {
    return handleApiError(err);
  }
}
