import { NextRequest, NextResponse } from 'next/server';
import bcrypt from 'bcryptjs';
import { z } from 'zod';
import { prisma } from '@/server/db';
import { setAuthCookie, signAuthToken } from '@/server/auth';
import { handleApiError } from '@/server/http';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';

const loginSchema = z.object({
  email: z.string().trim().email('Format email tidak valid.'),
  password: z.string().min(1, 'Kata sandi wajib diisi.'),
});

export async function POST(request: NextRequest) {
  try {
    const rawBody: unknown = await request.json();
    const body = loginSchema.parse(rawBody);
    const emailLower = body.email.toLowerCase();

    const dbUser = await prisma.user.findUnique({
      where: { email: emailLower },
      select: {
        id: true,
        email: true,
        passwordHash: true,
        fullName: true,
        role: true,
        tier: true,
        targetUniversity: true,
        targetMajor: true,
      },
    });

    if (!dbUser || !dbUser.passwordHash) {
      return NextResponse.json(
        { success: false, message: 'Email atau kata sandi tidak valid.' },
        { status: 401 }
      );
    }

    const isMatch = await bcrypt.compare(body.password, dbUser.passwordHash);
    if (!isMatch) {
      return NextResponse.json(
        { success: false, message: 'Email atau kata sandi tidak valid.' },
        { status: 401 }
      );
    }

    const token = await signAuthToken({
      id: dbUser.id,
      email: dbUser.email,
      role: dbUser.role,
    });

    const response = NextResponse.json({
      success: true,
      message: 'Login berhasil!',
      user: {
        id: dbUser.id,
        email: dbUser.email,
        fullName: dbUser.fullName,
        role: dbUser.role,
        tier: dbUser.tier,
        targetUniversity: dbUser.targetUniversity,
        targetMajor: dbUser.targetMajor,
      },
    });
    setAuthCookie(response, token);
    return response;
  } catch (err) {
    return handleApiError(err);
  }
}
