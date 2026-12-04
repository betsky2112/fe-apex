import { NextRequest, NextResponse } from 'next/server';
import { z } from 'zod';
import { prisma } from '@/server/db';
import { requireAuth } from '@/server/auth';
import { handleApiError } from '@/server/http';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';

const startSessionSchema = z.object({
  durationSeconds: z.number().int().min(60).max(14400).default(1800),
  questionIds: z.array(z.string().min(1)).optional(),
  examMode: z.enum(['drill', 'sprint', 'full']).default('sprint'),
  packageCode: z.string().trim().min(1).max(64).optional(),
});

export async function POST(request: NextRequest) {
  try {
    const auth = await requireAuth(request);
    if ('response' in auth) return auth.response;

    const rawBody: unknown = await request.json().catch(() => ({}));
    const body = startSessionSchema.parse(rawBody);

    if (body.examMode === 'full' && auth.user.tier === 'FREE' && auth.user.role !== 'ADMIN') {
      return NextResponse.json(
        {
          success: false,
          message: 'Upgrade ke paket PRO untuk memulai Simulasi Akbar 54 Soal.',
        },
        { status: 403 }
      );
    }

    let questionIds = body.questionIds && body.questionIds.length > 0 ? body.questionIds : [];

    if (questionIds.length === 0) {
      const dbQuestions = await prisma.question.findMany({
        select: { id: true, subtest: true },
      });

      if (body.examMode === 'drill') {
        questionIds = dbQuestions.slice(0, 5).map((q) => q.id);
      } else if (body.examMode === 'sprint') {
        const subMap = new Map<string, string[]>();
        for (const q of dbQuestions) {
          const arr = subMap.get(q.subtest) || [];
          arr.push(q.id);
          subMap.set(q.subtest, arr);
        }
        questionIds = Array.from(subMap.values()).flatMap((ids) => ids.slice(0, 2));
      } else {
        questionIds = dbQuestions.map((q) => q.id);
      }
    }

    if (questionIds.length === 0) {
      return NextResponse.json(
        {
          success: false,
          message: 'Bank soal belum tersedia di database. Silakan jalankan seed terlebih dahulu.',
        },
        { status: 400 }
      );
    }

    const sessionId = `cbt-sess-${Date.now()}-${Math.random().toString(36).substring(2, 7)}`;
    const packageCode =
      body.packageCode || `PAKET-${Math.random().toString(36).substring(2, 7).toUpperCase()}`;

    const created = await prisma.diagnosticSession.create({
      data: {
        id: sessionId,
        userId: auth.user.id,
        packageCode,
        examMode: body.examMode,
        durationSeconds: body.durationSeconds,
        questionIds,
        draftAnswers: {},
        status: 'IN_PROGRESS',
      },
    });

    return NextResponse.json(
      {
        success: true,
        sessionId: created.id,
        userId: created.userId,
        packageCode: created.packageCode,
        startedAt: created.startedAt.getTime(),
        durationSeconds: created.durationSeconds,
        totalQuestions: questionIds.length,
      },
      { status: 201 }
    );
  } catch (err) {
    return handleApiError(err);
  }
}
