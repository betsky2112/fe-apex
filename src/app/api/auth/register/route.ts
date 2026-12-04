import crypto from 'crypto';
import { NextRequest, NextResponse } from 'next/server';
import bcrypt from 'bcryptjs';
import { z } from 'zod';
import { prisma } from '@/server/db';
import { setAuthCookie, signAuthToken } from '@/server/auth';
import { handleApiError } from '@/server/http';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';

const registerSchema = z.object({
  fullName: z.string().trim().min(2, 'Nama lengkap minimal 2 karakter.'),
  email: z.string().trim().email('Format email tidak valid.'),
  password: z.string().min(6, 'Kata sandi minimal 6 karakter.'),
  targetUniversity: z.string().trim().optional(),
  targetMajor: z.string().trim().optional(),
  targetProgramId: z.string().trim().optional(),
  adminSecretKey: z.string().optional(),
});

function timingSafeEquals(a: string, b: string): boolean {
  const bufA = Buffer.from(a, 'utf8');
  const bufB = Buffer.from(b, 'utf8');
  if (bufA.length !== bufB.length) return false;
  return crypto.timingSafeEqual(bufA, bufB);
}

export async function POST(request: NextRequest) {
  try {
    const rawBody: unknown = await request.json();
    const body = registerSchema.parse(rawBody);
    const emailLower = body.email.toLowerCase();

    const existing = await prisma.user.findUnique({
      where: { email: emailLower },
      select: { id: true },
    });

    if (existing) {
      return NextResponse.json(
        { success: false, message: 'Email sudah terdaftar. Silakan masuk.' },
        { status: 409 }
      );
    }

    const envAdminKey = process.env.ADMIN_BOOTSTRAP_KEY?.trim() || '';
    const isAdmin =
      envAdminKey.length > 0 &&
      typeof body.adminSecretKey === 'string' &&
      body.adminSecretKey.length > 0 &&
      timingSafeEquals(body.adminSecretKey, envAdminKey);

    const role = isAdmin ? ('ADMIN' as const) : ('STUDENT' as const);
    const tier = isAdmin ? ('B2B' as const) : ('FREE' as const);
    const passwordHash = await bcrypt.hash(body.password, 10);

    let targetUniversity = body.targetUniversity || 'Universitas Indonesia';
    let targetMajor = body.targetMajor || 'Ilmu Komputer';

    const matchedProgram = body.targetProgramId
      ? await prisma.pTNProgram.findUnique({
          where: { id: body.targetProgramId },
        })
      : await prisma.pTNProgram.findFirst({
          where: {
            AND: [
              { universityName: { contains: targetUniversity, mode: 'insensitive' } },
              { programName: { contains: targetMajor, mode: 'insensitive' } },
            ],
          },
        });

    if (matchedProgram) {
      targetUniversity = matchedProgram.universityName;
      targetMajor = matchedProgram.programName;
    }

    const createdUser = await prisma.user.create({
      data: {
        email: emailLower,
        passwordHash,
        fullName: body.fullName,
        role,
        tier,
        targetUniversity,
        targetMajor,
      },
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

    if (matchedProgram) {
      await prisma.userPTNTarget.upsert({
        where: {
          userId_ptnProgramId: {
            userId: createdUser.id,
            ptnProgramId: matchedProgram.id,
          },
        },
        create: {
          userId: createdUser.id,
          ptnProgramId: matchedProgram.id,
          preference: 1,
        },
        update: { preference: 1 },
      });
    }

    const token = await signAuthToken({
      id: createdUser.id,
      email: createdUser.email,
      role: createdUser.role,
    });

    const response = NextResponse.json(
      {
        success: true,
        message: 'Registrasi berhasil!',
        user: createdUser,
      },
      { status: 201 }
    );
    setAuthCookie(response, token);
    return response;
  } catch (err) {
    return handleApiError(err);
  }
}
