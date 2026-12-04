import { NextRequest, NextResponse } from 'next/server';
import { z } from 'zod';
import { prisma } from '@/server/db';
import { requireAuth } from '@/server/auth';
import { handleApiError } from '@/server/http';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';

const targetSchema = z.object({
  ptnProgramId: z.string().min(1),
  preference: z.number().int().min(1).max(4).default(1),
});

export async function GET(request: NextRequest) {
  try {
    const auth = await requireAuth(request);
    if ('response' in auth) return auth.response;

    const targets = await prisma.userPTNTarget.findMany({
      where: { userId: auth.user.id },
      include: { ptnProgram: true },
      orderBy: { preference: 'asc' },
    });

    return NextResponse.json({
      success: true,
      targets,
    });
  } catch (err) {
    return handleApiError(err);
  }
}

export async function POST(request: NextRequest) {
  try {
    const auth = await requireAuth(request);
    if ('response' in auth) return auth.response;

    const rawBody: unknown = await request.json();
    const body = targetSchema.parse(rawBody);

    const maxTargets = auth.user.tier === 'FREE' && auth.user.role !== 'ADMIN' ? 1 : 4;

    if (maxTargets === 1 && body.preference > 1) {
      return NextResponse.json(
        {
          success: false,
          message:
            'Akun Free Tier hanya dapat menyimpan 1 pilihan prodi PTN. Upgrade ke PRO untuk menyimpan hingga 4 pilihan.',
        },
        { status: 403 }
      );
    }

    const programExists = await prisma.pTNProgram.findUnique({
      where: { id: body.ptnProgramId },
      select: { id: true, universityName: true, programName: true },
    });
    if (!programExists) {
      return NextResponse.json(
        { success: false, message: 'Program studi PTN tidak ditemukan.' },
        { status: 404 }
      );
    }

    const existingForProgram = await prisma.userPTNTarget.findUnique({
      where: {
        userId_ptnProgramId: {
          userId: auth.user.id,
          ptnProgramId: body.ptnProgramId,
        },
      },
    });

    if (!existingForProgram && maxTargets > 1) {
      const currentCount = await prisma.userPTNTarget.count({
        where: { userId: auth.user.id },
      });
      if (currentCount >= maxTargets) {
        return NextResponse.json(
          {
            success: false,
            message: 'Maksimal 4 pilihan program studi PTN telah tercapai.',
          },
          { status: 403 }
        );
      }
    }

    const target = await prisma.$transaction(async (tx) => {
      if (maxTargets === 1 && body.preference === 1) {
        await tx.userPTNTarget.deleteMany({
          where: {
            userId: auth.user.id,
            ptnProgramId: { not: body.ptnProgramId },
          },
        });
      }

      const saved = await tx.userPTNTarget.upsert({
        where: {
          userId_ptnProgramId: {
            userId: auth.user.id,
            ptnProgramId: body.ptnProgramId,
          },
        },
        create: {
          userId: auth.user.id,
          ptnProgramId: body.ptnProgramId,
          preference: body.preference,
        },
        update: {
          preference: body.preference,
        },
        include: { ptnProgram: true },
      });

      if (body.preference === 1) {
        await tx.user.update({
          where: { id: auth.user.id },
          data: {
            targetUniversity: programExists.universityName,
            targetMajor: programExists.programName,
          },
        });
      }

      return saved;
    });

    return NextResponse.json({
      success: true,
      target,
    });
  } catch (err) {
    return handleApiError(err);
  }
}

export async function DELETE(request: NextRequest) {
  try {
    const auth = await requireAuth(request);
    if ('response' in auth) return auth.response;

    const ptnProgramId = request.nextUrl.searchParams.get('ptnProgramId');
    if (!ptnProgramId) {
      return NextResponse.json(
        { success: false, message: 'Parameter ptnProgramId wajib disertakan.' },
        { status: 400 }
      );
    }

    await prisma.userPTNTarget.deleteMany({
      where: {
        userId: auth.user.id,
        ptnProgramId,
      },
    });

    return NextResponse.json({
      success: true,
      message: 'Target program studi berhasil dihapus.',
    });
  } catch (err) {
    return handleApiError(err);
  }
}
