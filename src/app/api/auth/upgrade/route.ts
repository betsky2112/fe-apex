import { NextRequest, NextResponse } from 'next/server';
import { z } from 'zod';
import { prisma } from '@/server/db';
import { requireAuth } from '@/server/auth';
import { handleApiError } from '@/server/http';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';

const upgradeSchema = z.object({
  targetUserId: z.string().optional(),
  tier: z.enum(['FREE', 'PRO', 'B2B']).default('PRO'),
});

export async function POST(request: NextRequest) {
  try {
    const auth = await requireAuth(request);
    if ('response' in auth) return auth.response;

    const rawBody: unknown = await request.json().catch(() => ({}));
    const body = upgradeSchema.parse(rawBody);

    const isAdmin = auth.user.role === 'ADMIN';
    const allowDemoUpgrade = process.env.ALLOW_DEMO_UPGRADE === 'true';

    if (!isAdmin && !allowDemoUpgrade) {
      return NextResponse.json(
        {
          success: false,
          message:
            'Upgrade mandiri membutuhkan integrasi payment gateway terverifikasi. Hubungi admin untuk aktivasi paket PRO.',
        },
        { status: 403 }
      );
    }

    const userIdToUpdate =
      isAdmin && body.targetUserId ? body.targetUserId : auth.user.id;

    // Non-admins cannot self-assign B2B or upgrade another user
    const targetTier = !isAdmin && body.tier === 'B2B' ? 'PRO' : body.tier;

    const updatedUser = await prisma.user.update({
      where: { id: userIdToUpdate },
      data: { tier: targetTier },
      select: {
        id: true,
        email: true,
        fullName: true,
        role: true,
        tier: true,
        targetUniversity: true,
        targetMajor: true,
      },
    });

    return NextResponse.json({
      success: true,
      message: `Akun berhasil di-upgrade ke paket ${updatedUser.tier}!`,
      user: updatedUser,
    });
  } catch (err) {
    return handleApiError(err);
  }
}
