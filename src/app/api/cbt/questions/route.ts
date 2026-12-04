import { NextRequest, NextResponse } from 'next/server';
import { SubtestType } from '@prisma/client';
import { prisma } from '@/server/db';
import { requireAuth } from '@/server/auth';
import { handleApiError } from '@/server/http';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';

const VALID_SUBTESTS = new Set<string>(Object.values(SubtestType));

function shuffleArray<T>(items: T[]): T[] {
  const arr = [...items];
  for (let i = arr.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [arr[i], arr[j]] = [arr[j], arr[i]];
  }
  return arr;
}

export async function GET(request: NextRequest) {
  try {
    const auth = await requireAuth(request);
    if ('response' in auth) return auth.response;

    const { searchParams } = request.nextUrl;
    const subtestParam = searchParams.get('subtest');
    const perSubtestParam = searchParams.get('perSubtest');
    const shuffleParam = searchParams.get('shuffle');
    const limitParam = searchParams.get('limit');

    if (
      !perSubtestParam &&
      !subtestParam &&
      auth.user.tier === 'FREE' &&
      auth.user.role !== 'ADMIN'
    ) {
      return NextResponse.json(
        {
          success: false,
          message: 'Upgrade ke paket PRO untuk mengakses Simulasi Akbar 54 Soal.',
        },
        { status: 403 }
      );
    }

    if (subtestParam && !VALID_SUBTESTS.has(subtestParam)) {
      return NextResponse.json(
        { success: false, message: 'Parameter subtest tidak valid.' },
        { status: 400 }
      );
    }

    let list = await prisma.question.findMany({
      where: subtestParam ? { subtest: subtestParam as SubtestType } : undefined,
      select: {
        id: true,
        subtest: true,
        topic: true,
        subtopic: true,
        questionType: true,
        promptHtml: true,
        options: true,
        difficultyIrtB: true,
        discriminationA: true,
        guessingC: true,
      },
      orderBy: { id: 'asc' },
    });

    if (!subtestParam && perSubtestParam) {
      const perSub = Math.max(1, parseInt(perSubtestParam, 10) || 2);
      const subMap = new Map<string, typeof list>();
      for (const item of list) {
        const group = subMap.get(item.subtest) || [];
        group.push(item);
        subMap.set(item.subtest, group);
      }

      const sampled: typeof list = [];
      for (const pool of subMap.values()) {
        sampled.push(...shuffleArray(pool).slice(0, perSub));
      }
      list = sampled;
    }

    if (shuffleParam !== 'false') {
      list = shuffleArray(list);
    }

    if (limitParam) {
      const limit = parseInt(limitParam, 10);
      if (!Number.isNaN(limit) && limit > 0) {
        list = list.slice(0, limit);
      }
    }

    return NextResponse.json({
      success: true,
      count: list.length,
      questions: list,
      packageCode: `PAKET-${Math.random().toString(36).substring(2, 7).toUpperCase()}`,
      generatedAt: Date.now(),
    });
  } catch (err) {
    return handleApiError(err);
  }
}
