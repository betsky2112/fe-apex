import { NextRequest, NextResponse } from 'next/server';
import { CardState as PrismaCardState } from '@prisma/client';
import { z } from 'zod';
import { prisma } from '@/server/db';
import { requireAuth } from '@/server/auth';
import { handleApiError } from '@/server/http';
import { CardRecord, CardState, FsrsScheduler, Rating } from '@/server/engines/fsrs';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';

const reviewSchema = z.object({
  questionId: z.string().min(1),
  rating: z.enum(['1', '2', '3', '4']),
});

const scheduler = new FsrsScheduler();

function toNumericState(state: PrismaCardState): CardState {
  switch (state) {
    case 'LEARNING':
      return CardState.Learning;
    case 'REVIEW':
      return CardState.Review;
    case 'RELEARNING':
      return CardState.Relearning;
    case 'NEW':
    default:
      return CardState.New;
  }
}

function toPrismaState(state: CardState): PrismaCardState {
  switch (state) {
    case CardState.Learning:
      return 'LEARNING';
    case CardState.Review:
      return 'REVIEW';
    case CardState.Relearning:
      return 'RELEARNING';
    case CardState.New:
    default:
      return 'NEW';
  }
}

export async function POST(request: NextRequest) {
  try {
    const auth = await requireAuth(request);
    if ('response' in auth) return auth.response;

    const rawBody: unknown = await request.json();
    const body = reviewSchema.parse(rawBody);

    const dbCard = await prisma.fSRSCard.findUnique({
      where: {
        userId_questionId: {
          userId: auth.user.id,
          questionId: body.questionId,
        },
      },
      include: { question: true },
    });

    if (!dbCard) {
      return NextResponse.json(
        { success: false, message: 'Kartu tidak ditemukan di Buku Dosa Anda.' },
        { status: 404 }
      );
    }

    const baseCard: CardRecord = {
      due: dbCard.due,
      stability: dbCard.stability,
      difficulty: dbCard.difficulty,
      elapsedDays: 0,
      scheduledDays: 1,
      reps: dbCard.reps,
      lapses: dbCard.lapses,
      state: toNumericState(dbCard.state),
      lastReview: dbCard.lastReview || undefined,
    };

    const now = new Date();
    const ratingNumber = parseInt(body.rating, 10) as Rating;
    const updated = scheduler.review(baseCard, ratingNumber, now);

    const saved = await prisma.fSRSCard.update({
      where: {
        userId_questionId: {
          userId: auth.user.id,
          questionId: body.questionId,
        },
      },
      data: {
        stability: updated.stability,
        difficulty: updated.difficulty,
        due: updated.due,
        reps: updated.reps,
        lapses: updated.lapses,
        state: toPrismaState(updated.state),
        lastReview: now,
      },
      include: { question: true },
    });

    return NextResponse.json({
      success: true,
      card: {
        id: saved.id,
        userId: saved.userId,
        questionId: saved.questionId,
        stability: saved.stability,
        difficulty: saved.difficulty,
        due: saved.due.toISOString(),
        reps: saved.reps,
        lapses: saved.lapses,
        state: updated.state,
        lastReview: saved.lastReview?.toISOString() || null,
      },
      nextScheduledIntervalDays: updated.scheduledDays,
      dueFormatted: updated.due.toISOString(),
    });
  } catch (err) {
    return handleApiError(err);
  }
}
