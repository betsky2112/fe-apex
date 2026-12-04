import { NextResponse } from 'next/server';
import { ZodError } from 'zod';

interface PrismaLikeError {
  code?: string;
  name?: string;
  message?: string;
}

export function handleApiError(error: unknown): NextResponse {
  if (error instanceof ZodError) {
    return NextResponse.json(
      {
        success: false,
        message: 'Data masukan tidak valid.',
        errors: error.flatten().fieldErrors,
      },
      { status: 400 }
    );
  }

  if (error && typeof error === 'object') {
    const prismaErr = error as PrismaLikeError;
    if (prismaErr.code === 'P2002') {
      return NextResponse.json(
        {
          success: false,
          message: 'Data sudah terdaftar (konflik unik).',
        },
        { status: 409 }
      );
    }

    if (prismaErr.code === 'P2025') {
      return NextResponse.json(
        {
          success: false,
          message: 'Data yang diminta tidak ditemukan.',
        },
        { status: 404 }
      );
    }

    if (
      prismaErr.name === 'PrismaClientInitializationError' ||
      (typeof prismaErr.code === 'string' && prismaErr.code.startsWith('P10'))
    ) {
      return NextResponse.json(
        {
          success: false,
          message: 'Layanan database sedang tidak tersedia. Silakan coba beberapa saat lagi.',
        },
        { status: 503 }
      );
    }
  }

  console.error('Unhandled API error:', error);
  return NextResponse.json(
    {
      success: false,
      message: 'Terjadi kesalahan internal pada server.',
    },
    { status: 500 }
  );
}
