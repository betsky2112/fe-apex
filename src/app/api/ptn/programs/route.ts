import { NextResponse } from 'next/server';
import { prisma } from '@/server/db';
import { handleApiError } from '@/server/http';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';

export async function GET() {
  try {
    const programs = await prisma.pTNProgram.findMany({
      orderBy: [{ universityName: 'asc' }, { programName: 'asc' }],
    });

    return NextResponse.json({
      success: true,
      count: programs.length,
      programs,
    });
  } catch (err) {
    return handleApiError(err);
  }
}
