import { NextRequest, NextResponse } from 'next/server';
import { z } from 'zod';
import { prisma } from '@/server/db';
import { handleApiError } from '@/server/http';
import { calculatePassProbability } from '@/server/engines/ptn';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';

const probSchema = z.object({
  userAverageIrtScore: z.number().min(200).max(900),
  ptnProgramId: z.string().optional(),
  customCutoff: z.number().min(200).max(900).optional(),
  customQuota: z.number().min(1).optional(),
  customApplicants: z.number().min(1).optional(),
});

export async function POST(request: NextRequest) {
  try {
    const rawBody: unknown = await request.json();
    const body = probSchema.parse(rawBody);

    let cutoff = body.customCutoff ?? 650;
    let quota = body.customQuota ?? 50;
    let applicants = body.customApplicants ?? 1500;
    let programName = 'Custom Program';

    if (body.ptnProgramId) {
      const found = await prisma.pTNProgram.findUnique({
        where: { id: body.ptnProgramId },
      });

      if (!found) {
        return NextResponse.json(
          { success: false, message: 'Program studi PTN tidak ditemukan.' },
          { status: 404 }
        );
      }

      cutoff = found.estimatedCutoff;
      quota = found.quota;
      applicants = found.applicantCount;
      programName = `${found.universityName} - ${found.programName}`;
    }

    const result = calculatePassProbability({
      userAverageIrtScore: body.userAverageIrtScore,
      estimatedCutoff: cutoff,
      quota,
      applicantCount: applicants,
    });

    return NextResponse.json({
      success: true,
      programName,
      userScore: body.userAverageIrtScore,
      targetCutoff: cutoff,
      ...result,
    });
  } catch (err) {
    return handleApiError(err);
  }
}
