import { NextRequest, NextResponse } from 'next/server';
import { z } from 'zod';
import { prisma } from '@/server/db';
import { requireAuth } from '@/server/auth';
import { handleApiError } from '@/server/http';
import { evaluateRiasec } from '@/server/engines/ptn';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';

const riasecSchema = z.object({
  realistic: z.number().min(0).max(100),
  investigative: z.number().min(0).max(100),
  artistic: z.number().min(0).max(100),
  social: z.number().min(0).max(100),
  enterprising: z.number().min(0).max(100),
  conventional: z.number().min(0).max(100),
});

export async function GET(request: NextRequest) {
  try {
    const auth = await requireAuth(request);
    if ('response' in auth) return auth.response;

    const saved = await prisma.psychometricResult.findUnique({
      where: { userId: auth.user.id },
    });

    if (!saved) {
      return NextResponse.json({ success: true, result: null });
    }

    const result = evaluateRiasec({
      realistic: saved.scoreR,
      investigative: saved.scoreI,
      artistic: saved.scoreA,
      social: saved.scoreS,
      enterprising: saved.scoreE,
      conventional: saved.scoreC,
    });

    return NextResponse.json({
      success: true,
      result,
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
    const body = riasecSchema.parse(rawBody);
    const result = evaluateRiasec(body);

    await prisma.psychometricResult.upsert({
      where: { userId: auth.user.id },
      create: {
        userId: auth.user.id,
        scoreR: Math.round(body.realistic),
        scoreI: Math.round(body.investigative),
        scoreA: Math.round(body.artistic),
        scoreS: Math.round(body.social),
        scoreE: Math.round(body.enterprising),
        scoreC: Math.round(body.conventional),
        primaryCode: result.primaryCode,
      },
      update: {
        scoreR: Math.round(body.realistic),
        scoreI: Math.round(body.investigative),
        scoreA: Math.round(body.artistic),
        scoreS: Math.round(body.social),
        scoreE: Math.round(body.enterprising),
        scoreC: Math.round(body.conventional),
        primaryCode: result.primaryCode,
      },
    });

    return NextResponse.json({
      success: true,
      result,
    });
  } catch (err) {
    return handleApiError(err);
  }
}
