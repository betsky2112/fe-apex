import { NextRequest, NextResponse } from 'next/server';
import { requireAuth } from '@/server/auth';
import { handleApiError } from '@/server/http';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';

export async function GET(request: NextRequest) {
  try {
    const auth = await requireAuth(request);
    if ('response' in auth) return auth.response;

    return NextResponse.json({
      success: true,
      user: auth.user,
    });
  } catch (err) {
    return handleApiError(err);
  }
}
