import { NextResponse } from 'next/server';
import { prisma } from '@/server/db';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';

export async function GET() {
  try {
    await prisma.$queryRaw`SELECT 1`;
    return NextResponse.json({
      status: 'ok',
      database: 'connected',
      provider: 'Supabase PostgreSQL',
      system: 'ApexSNBT Autonomous Learning OS',
      version: '2.0.0',
      timestamp: new Date().toISOString(),
      engines: {
        irt: '3PL Maximum A Posteriori (theta ~ N(0,1))',
        fsrs: 'v4/v5 Three-Component Memory Model',
        socratic: '4-Tier Guardrailed RAG Engine',
        ptn: 'Sigmoid Calibrated Acceptance Compass',
      },
    });
  } catch (err) {
    console.error('Healthcheck database check failed:', err);
    return NextResponse.json(
      {
        status: 'degraded',
        database: 'disconnected',
        provider: 'Supabase PostgreSQL',
        system: 'ApexSNBT Autonomous Learning OS',
        timestamp: new Date().toISOString(),
      },
      { status: 503 }
    );
  }
}
