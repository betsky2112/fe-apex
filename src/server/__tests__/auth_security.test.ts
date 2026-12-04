import { describe, it, expect, vi, beforeEach } from 'vitest';
import { NextRequest } from 'next/server';
import { z } from 'zod';
import { signAuthToken, verifyAuthToken, requireAuth, requireRole, AUTH_COOKIE_NAME } from '../auth';
import { handleApiError } from '../http';
import { prisma } from '../db';
import { GET as getVaultCards } from '../../app/api/vault/cards/route';

describe('JWT Auth & Cookie Security (jose)', () => {
  it('signs and verifies JWT payload accurately', async () => {
    const token = await signAuthToken({
      id: 'user-123',
      email: 'student@apexsnbt.id',
      role: 'STUDENT',
    });

    const verified = await verifyAuthToken(token);
    expect(verified).toEqual({
      id: 'user-123',
      email: 'student@apexsnbt.id',
      role: 'STUDENT',
    });
  });

  it('rejects tampered or malformed JWT tokens', async () => {
    const invalid = await verifyAuthToken('invalid.jwt.token');
    expect(invalid).toBeNull();
  });
});

describe('API Error Mapping (Zod & Prisma)', () => {
  it('maps ZodError to HTTP 400', async () => {
    const schema = z.object({ email: z.string().email() });
    let caught: unknown;
    try {
      schema.parse({ email: 'not-an-email' });
    } catch (err) {
      caught = err;
    }

    const res = handleApiError(caught);
    expect(res.status).toBe(400);
    const body = (await res.json()) as { success: boolean };
    expect(body.success).toBe(false);
  });

  it('maps Prisma P2002 unique violation to HTTP 409', () => {
    const res = handleApiError({ code: 'P2002' });
    expect(res.status).toBe(409);
  });

  it('maps Prisma P2025 not found to HTTP 404', () => {
    const res = handleApiError({ code: 'P2025' });
    expect(res.status).toBe(404);
  });

  it('maps Prisma P1001 connection error to HTTP 503', () => {
    const res = handleApiError({ code: 'P1001' });
    expect(res.status).toBe(503);
  });
});

describe('Route Auth & RBAC Guards', () => {
  beforeEach(() => {
    vi.restoreAllMocks();
  });

  it('returns 401 on GET /api/vault/cards without session cookie or bearer token', async () => {
    const req = new NextRequest('http://localhost:3000/api/vault/cards');
    const res = await getVaultCards(req);
    expect(res.status).toBe(401);
  });

  it('returns 403 when STUDENT tries to access ADMIN-guarded route helper', async () => {
    const token = await signAuthToken({
      id: 'stu-1',
      email: 'stu@apexsnbt.id',
      role: 'STUDENT',
    });

    vi.spyOn(prisma.user, 'findUnique').mockResolvedValueOnce({
      id: 'stu-1',
      email: 'stu@apexsnbt.id',
      fullName: 'Siswa Uji',
      role: 'STUDENT',
      tier: 'FREE',
      targetUniversity: 'UI',
      targetMajor: 'Ilmu Komputer',
    } as never);

    const req = new NextRequest('http://localhost:3000/api/admin/stats', {
      headers: {
        cookie: `${AUTH_COOKIE_NAME}=${token}`,
      },
    });

    const guard = await requireRole(req, ['ADMIN']);
    expect('response' in guard).toBe(true);
    if ('response' in guard) {
      expect(guard.response.status).toBe(403);
    }
  });

  it('returns authenticated user when valid cookie and DB user exist', async () => {
    const token = await signAuthToken({
      id: 'adm-1',
      email: 'admin@apexsnbt.id',
      role: 'ADMIN',
    });

    vi.spyOn(prisma.user, 'findUnique').mockResolvedValueOnce({
      id: 'adm-1',
      email: 'admin@apexsnbt.id',
      fullName: 'Admin Uji',
      role: 'ADMIN',
      tier: 'B2B',
      targetUniversity: 'ITB',
      targetMajor: 'Informatika',
    } as never);

    const req = new NextRequest('http://localhost:3000/api/auth/me', {
      headers: {
        cookie: `${AUTH_COOKIE_NAME}=${token}`,
      },
    });

    const guard = await requireAuth(req);
    expect('user' in guard).toBe(true);
    if ('user' in guard) {
      expect(guard.user.id).toBe('adm-1');
      expect(guard.user.role).toBe('ADMIN');
    }
  });
});
