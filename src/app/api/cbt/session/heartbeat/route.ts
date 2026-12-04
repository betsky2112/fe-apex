import { NextRequest, NextResponse } from 'next/server';
import { Prisma } from '@prisma/client';
import { z } from 'zod';
import { prisma } from '@/server/db';
import { requireAuth } from '@/server/auth';
import { handleApiError } from '@/server/http';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';

const answerEntrySchema = z.object({
  response: z.string(),
  timeSpentSec: z.number().min(0),
  confidence: z.enum(['HIGH', 'MEDIUM', 'LOW']).optional(),
});

const heartbeatSchema = z.object({
  sessionId: z.string().min(1),
  answers: z.record(answerEntrySchema).optional(),
  telemetryEvent: z
    .object({
      eventType: z.enum(['TAB_SWITCH', 'WINDOW_BLUR', 'FULLSCREEN_EXIT', 'HEARTBEAT_SYNC']),
      metadata: z.record(z.unknown()).optional(),
    })
    .optional(),
});

export async function POST(request: NextRequest) {
  try {
    const auth = await requireAuth(request);
    if ('response' in auth) return auth.response;

    const rawBody: unknown = await request.json();
    const body = heartbeatSchema.parse(rawBody);

    const session = await prisma.diagnosticSession.findFirst({
      where: { id: body.sessionId, userId: auth.user.id },
      select: { id: true, status: true, draftAnswers: true },
    });

    if (!session) {
      return NextResponse.json(
        { success: false, message: 'Sesi ujian tidak ditemukan.' },
        { status: 404 }
      );
    }

    if (session.status !== 'IN_PROGRESS') {
      return NextResponse.json(
        { success: false, message: 'Sesi ujian sudah berakhir.' },
        { status: 400 }
      );
    }

    const existingDraft =
      session.draftAnswers && typeof session.draftAnswers === 'object' && !Array.isArray(session.draftAnswers)
        ? (session.draftAnswers as Record<string, z.infer<typeof answerEntrySchema>>)
        : {};

    const mergedAnswers = body.answers
      ? { ...existingDraft, ...body.answers }
      : existingDraft;

    if (body.answers) {
      await prisma.diagnosticSession.update({
        where: { id: session.id },
        data: {
          draftAnswers: mergedAnswers as unknown as Prisma.InputJsonValue,
        },
      });
    }

    if (body.telemetryEvent) {
      await prisma.cbtTelemetryLog.create({
        data: {
          sessionId: session.id,
          userId: auth.user.id,
          eventType: body.telemetryEvent.eventType,
          metadata: body.telemetryEvent.metadata
            ? (body.telemetryEvent.metadata as Prisma.InputJsonValue)
            : undefined,
        },
      });
    }

    const telemetryViolations = await prisma.cbtTelemetryLog.count({
      where: {
        sessionId: session.id,
        eventType: { not: 'HEARTBEAT_SYNC' },
      },
    });

    const recordedAnswersCount = Object.values(mergedAnswers).filter(
      (a) => Boolean(a?.response && a.response.trim() !== '')
    ).length;

    return NextResponse.json({
      success: true,
      serverTime: Date.now(),
      recordedAnswersCount,
      telemetryViolations,
    });
  } catch (err) {
    return handleApiError(err);
  }
}
