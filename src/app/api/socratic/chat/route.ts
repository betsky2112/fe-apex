import { NextRequest, NextResponse } from 'next/server';
import { z } from 'zod';
import { prisma } from '@/server/db';
import { requireAuth } from '@/server/auth';
import { handleApiError } from '@/server/http';
import { SocraticContext, SocraticTier } from '@/server/engines/socratic';
import { LlmService } from '@/server/services/llm.service';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';

const chatSchema = z.object({
  questionId: z.string().min(1),
  currentTier: z.nativeEnum(SocraticTier).default(SocraticTier.Tier1_ConceptualProbe),
  userMessage: z.string().trim().min(1).max(2000).default('Saya buntu, bagaimana memulainya?'),
  history: z
    .array(
      z.object({
        role: z.enum(['user', 'assistant']),
        content: z.string(),
      })
    )
    .max(30)
    .optional()
    .default([]),
});

export async function POST(request: NextRequest) {
  try {
    const auth = await requireAuth(request);
    if ('response' in auth) return auth.response;

    const rawBody: unknown = await request.json();
    const body = chatSchema.parse(rawBody);

    const dailyLimit =
      auth.user.tier === 'FREE' && auth.user.role !== 'ADMIN' ? 3 : 50;
    const dateKey = new Date().toISOString().slice(0, 10); // YYYY-MM-DD (UTC)

    const currentUsage = await prisma.socraticUsageLog.findUnique({
      where: {
        userId_dateKey: {
          userId: auth.user.id,
          dateKey,
        },
      },
      select: { count: true },
    });

    const usedToday = currentUsage?.count ?? 0;
    if (usedToday >= dailyLimit) {
      return NextResponse.json(
        {
          success: false,
          message:
            auth.user.tier === 'FREE'
              ? 'Kuota Socratic AI Mentor harian Anda (3 chat/hari untuk Free Tier) telah habis. Upgrade ke PRO untuk akses lebih luas!'
              : 'Batas penggunaan wajar harian Socratic AI Mentor tercapai. Silakan lanjutkan besok.',
          remainingQuota: 0,
        },
        { status: 429 }
      );
    }

    const question = await prisma.question.findUnique({
      where: { id: body.questionId },
    });

    if (!question) {
      return NextResponse.json(
        { success: false, message: 'Soal tidak ditemukan.' },
        { status: 404 }
      );
    }

    const context: SocraticContext = {
      subtest: question.subtest,
      topic: question.topic,
      subtopic: question.subtopic,
      promptHtml: question.promptHtml,
      options: (question.options as { id: string; text: string }[]) || [],
      correctAnswer: question.correctAnswer,
      explanationHtml: question.explanationHtml,
      currentTier: body.currentTier,
      userMessage: body.userMessage,
      conversationHistory: body.history,
    };

    const result = await LlmService.generateSocraticGuidance(context);

    const updatedUsage = await prisma.socraticUsageLog.upsert({
      where: {
        userId_dateKey: {
          userId: auth.user.id,
          dateKey,
        },
      },
      create: {
        userId: auth.user.id,
        dateKey,
        count: 1,
      },
      update: {
        count: { increment: 1 },
      },
    });

    return NextResponse.json({
      success: true,
      tier: body.currentTier,
      response: result.text,
      provider: result.providerUsed,
      guardrail: {
        isCompliant: result.isCompliant,
        violationsDetected: result.violationsDetected,
      },
      nextSuggestedTier: Math.min(4, body.currentTier + 1),
      remainingQuota: Math.max(0, dailyLimit - updatedUsage.count),
    });
  } catch (err) {
    return handleApiError(err);
  }
}
