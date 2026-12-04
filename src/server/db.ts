import { PrismaClient } from '@prisma/client';
import { normalizeDatabaseUrl } from './dbUrl';

declare global {
  var prismaGlobal: PrismaClient | undefined;
}

const datasourceUrl = normalizeDatabaseUrl(process.env.DATABASE_URL);

export const prisma: PrismaClient =
  globalThis.prismaGlobal ??
  new PrismaClient({
    ...(datasourceUrl ? { datasourceUrl } : {}),
    log: process.env.NODE_ENV === 'development' ? ['warn', 'error'] : ['error'],
  });

if (process.env.NODE_ENV !== 'production') {
  globalThis.prismaGlobal = prisma;
}
