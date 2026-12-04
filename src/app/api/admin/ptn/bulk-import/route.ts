import { NextRequest, NextResponse } from 'next/server';
import { z } from 'zod';
import { prisma } from '@/server/db';
import { requireRole } from '@/server/auth';
import { handleApiError } from '@/server/http';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';

const ptnProgramSchema = z.object({
  id: z.string().min(1).optional(),
  universityName: z.string().min(2),
  facultyName: z.string().min(2),
  programName: z.string().min(2),
  category: z.string().default('Saintek'),
  quota: z.number().int().min(1),
  applicantCount: z.number().int().min(1),
  estimatedCutoff: z.number().min(300).max(900),
});

const bulkPtnSchema = z.object({
  programs: z.array(ptnProgramSchema).min(1).max(1000),
});

export async function POST(request: NextRequest) {
  try {
    const auth = await requireRole(request, ['ADMIN']);
    if ('response' in auth) return auth.response;

    const rawBody: unknown = await request.json();
    const body = bulkPtnSchema.parse(rawBody);

    await prisma.$transaction(async (tx) => {
      for (let i = 0; i < body.programs.length; i++) {
        const p = body.programs[i];
        const pId =
          p.id || `ptn-${Date.now()}-${i}-${Math.random().toString(36).substring(2, 6)}`;

        await tx.pTNProgram.upsert({
          where: { id: pId },
          update: {
            universityName: p.universityName,
            facultyName: p.facultyName,
            programName: p.programName,
            category: p.category,
            quota: p.quota,
            applicantCount: p.applicantCount,
            estimatedCutoff: p.estimatedCutoff,
          },
          create: {
            id: pId,
            universityName: p.universityName,
            facultyName: p.facultyName,
            programName: p.programName,
            category: p.category,
            quota: p.quota,
            applicantCount: p.applicantCount,
            estimatedCutoff: p.estimatedCutoff,
          },
        });
      }
    });

    const totalPtnCount = await prisma.pTNProgram.count();

    return NextResponse.json(
      {
        success: true,
        message: `Berhasil mengimpor ${body.programs.length} data program studi PTN.`,
        importedCount: body.programs.length,
        totalPtnCount,
      },
      { status: 201 }
    );
  } catch (err) {
    return handleApiError(err);
  }
}
