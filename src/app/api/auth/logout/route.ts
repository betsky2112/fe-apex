import { NextResponse } from 'next/server';
import { clearAuthCookie } from '@/server/auth';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';

export async function POST() {
  const response = NextResponse.json({
    success: true,
    message: 'Berhasil keluar dari sesi.',
  });
  clearAuthCookie(response);
  return response;
}
