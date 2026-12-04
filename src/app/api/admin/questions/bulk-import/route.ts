import { NextRequest, NextResponse } from 'next/server';
import { z } from 'zod';
import { prisma } from '@/server/db';
import { requireRole } from '@/server/auth';
import { handleApiError } from '@/server/http';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';

const questionItemSchema = z.object({
  id: z.string().min(1).optional(),
  subtest: z.enum([
    'PENALARAN_UMUM',
    'PENGETAHUAN_KUANTITATIF',
    'PEMAHAMAN_BACAAN_MENULIS',
    'PENGETAHUAN_PEMAHAMAN_UMUM',
    'LITERASI_INDONESIA',
    'LITERASI_INGGRIS',
    'PENALARAN_MATEMATIKA',
  ]),
  topic: z.string().min(2),
  subtopic: z.string().min(2),
  questionType: z
    .enum(['SINGLE_CHOICE', 'COMPLEX_CHOICE', 'NUMERIC_INPUT'])
    .default('SINGLE_CHOICE'),
  promptHtml: z.string().min(5),
  options: z.array(z.object({ id: z.string(), text: z.string() })).min(1),
  correctAnswer: z.string().min(1),
  explanationHtml: z.string().min(5),
  difficultyIrtB: z.number().min(-3.5).max(3.5),
  discriminationA: z.number().min(0.2).max(3.0),
  guessingC: z.number().min(0.0).max(0.5).default(0.2),
});

const bulkQuestionSchema = z.object({
  questions: z.array(questionItemSchema).min(1).max(1000),
});

export async function POST(request: NextRequest) {
  try {
    const auth = await requireRole(request, ['ADMIN']);
    if ('response' in auth) return auth.response;

    const rawBody: unknown = await request.json();
    const body = bulkQuestionSchema.parse(rawBody);

    const subtestCounts: Record<string, number> = {};

    await prisma.$transaction(async (tx) => {
      for (let i = 0; i < body.questions.length; i++) {
        const q = body.questions[i];
        const qId =
          q.id || `q-prod-${Date.now()}-${i}-${Math.random().toString(36).substring(2, 6)}`;
        subtestCounts[q.subtest] = (subtestCounts[q.subtest] || 0) + 1;

        await tx.question.upsert({
          where: { id: qId },
          update: {
            subtest: q.subtest,
            topic: q.topic,
            subtopic: q.subtopic,
            questionType: q.questionType,
            promptHtml: q.promptHtml,
            options: q.options,
            correctAnswer: q.correctAnswer,
            explanationHtml: q.explanationHtml,
            difficultyIrtB: q.difficultyIrtB,
            discriminationA: q.discriminationA,
            guessingC: q.guessingC,
          },
          create: {
            id: qId,
            subtest: q.subtest,
            topic: q.topic,
            subtopic: q.subtopic,
            questionType: q.questionType,
            promptHtml: q.promptHtml,
            options: q.options,
            correctAnswer: q.correctAnswer,
            explanationHtml: q.explanationHtml,
            difficultyIrtB: q.difficultyIrtB,
            discriminationA: q.discriminationA,
            guessingC: q.guessingC,
          },
        });
      }
    });

    const totalBankSize = await prisma.question.count();

    return NextResponse.json(
      {
        success: true,
        message: `Berhasil mengimpor ${body.questions.length} butir soal ke Bank Soal Produksi.`,
        importedCount: body.questions.length,
        subtestCounts,
        totalBankSize,
      },
      { status: 201 }
    );
  } catch (err) {
    return handleApiError(err);
  }
}
