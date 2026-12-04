import { SignJWT, jwtVerify } from 'jose';
import type { NextRequest, NextResponse } from 'next/server';
import { NextResponse as ResponseFactory } from 'next/server';
import { prisma } from './db';

export const AUTH_COOKIE_NAME = 'apex_session';

export type RoleType = 'STUDENT' | 'ADMIN' | 'MENTOR';
export type TierType = 'FREE' | 'PRO' | 'B2B';

export interface JwtUserPayload {
  id: string;
  email: string;
  role: RoleType;
}

export interface AuthenticatedUser {
  id: string;
  email: string;
  fullName: string;
  role: RoleType;
  tier: TierType;
  targetUniversity: string | null;
  targetMajor: string | null;
}

const DEV_ONLY_FALLBACK_SECRET = 'apex-dev-only-jwt-secret-do-not-use-in-production-32chars';

export function getJwtSecret(): Uint8Array {
  const secret = process.env.JWT_SECRET;
  if (process.env.NODE_ENV === 'production') {
    if (!secret || secret.trim().length < 32) {
      throw new Error(
        'JWT_SECRET environment variable must be set and at least 32 characters in production.'
      );
    }
    return new TextEncoder().encode(secret.trim());
  }

  return new TextEncoder().encode((secret && secret.trim()) || DEV_ONLY_FALLBACK_SECRET);
}

export async function signAuthToken(payload: JwtUserPayload): Promise<string> {
  return new SignJWT({
    id: payload.id,
    email: payload.email,
    role: payload.role,
  })
    .setProtectedHeader({ alg: 'HS256' })
    .setSubject(payload.id)
    .setIssuedAt()
    .setExpirationTime('7d')
    .sign(getJwtSecret());
}

export async function verifyAuthToken(token: string): Promise<JwtUserPayload | null> {
  try {
    const { payload } = await jwtVerify(token, getJwtSecret());
    if (
      typeof payload.id !== 'string' ||
      typeof payload.email !== 'string' ||
      typeof payload.role !== 'string'
    ) {
      return null;
    }
    return {
      id: payload.id,
      email: payload.email,
      role: payload.role as RoleType,
    };
  } catch {
    return null;
  }
}

export function setAuthCookie(response: NextResponse, token: string): void {
  response.cookies.set(AUTH_COOKIE_NAME, token, {
    httpOnly: true,
    secure: process.env.NODE_ENV === 'production',
    sameSite: 'lax',
    path: '/',
    maxAge: 60 * 60 * 24 * 7, // 7 days
  });
}

export function clearAuthCookie(response: NextResponse): void {
  response.cookies.set(AUTH_COOKIE_NAME, '', {
    httpOnly: true,
    secure: process.env.NODE_ENV === 'production',
    sameSite: 'lax',
    path: '/',
    maxAge: 0,
  });
}

export function extractTokenFromRequest(request: NextRequest): string | null {
  const cookieToken = request.cookies.get(AUTH_COOKIE_NAME)?.value;
  if (cookieToken && cookieToken.trim()) {
    return cookieToken.trim();
  }

  const authHeader = request.headers.get('authorization');
  if (authHeader && authHeader.startsWith('Bearer ')) {
    const bearer = authHeader.slice(7).trim();
    if (bearer) return bearer;
  }

  return null;
}

export async function getSessionUser(request: NextRequest): Promise<AuthenticatedUser | null> {
  const token = extractTokenFromRequest(request);
  if (!token) return null;

  const decoded = await verifyAuthToken(token);
  if (!decoded) return null;

  const dbUser = await prisma.user.findUnique({
    where: { id: decoded.id },
    select: {
      id: true,
      email: true,
      fullName: true,
      role: true,
      tier: true,
      targetUniversity: true,
      targetMajor: true,
    },
  });

  if (!dbUser) return null;

  return {
    id: dbUser.id,
    email: dbUser.email,
    fullName: dbUser.fullName,
    role: dbUser.role as RoleType,
    tier: dbUser.tier as TierType,
    targetUniversity: dbUser.targetUniversity,
    targetMajor: dbUser.targetMajor,
  };
}

export async function requireAuth(
  request: NextRequest
): Promise<{ user: AuthenticatedUser } | { response: NextResponse }> {
  const user = await getSessionUser(request);
  if (!user) {
    return {
      response: ResponseFactory.json(
        {
          success: false,
          message: 'Sesi tidak valid atau kedaluwarsa. Silakan masuk kembali.',
        },
        { status: 401 }
      ),
    };
  }
  return { user };
}

export async function requireRole(
  request: NextRequest,
  allowedRoles: RoleType[]
): Promise<{ user: AuthenticatedUser } | { response: NextResponse }> {
  const authResult = await requireAuth(request);
  if ('response' in authResult) {
    return authResult;
  }

  if (!allowedRoles.includes(authResult.user.role)) {
    return {
      response: ResponseFactory.json(
        {
          success: false,
          message: 'Akses ditolak: Wewenang peran Anda tidak mencukupi.',
        },
        { status: 403 }
      ),
    };
  }

  return authResult;
}
