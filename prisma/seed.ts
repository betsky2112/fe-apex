import fs from 'node:fs';
import path from 'node:path';
import { PrismaClient } from '@prisma/client';
import bcrypt from 'bcryptjs';
import { SEED_QUESTIONS, SEED_PTN_PROGRAMS } from '../src/server/seedData';
import { normalizeDatabaseUrl } from '../src/server/dbUrl';

function loadLocalEnvFile(): void {
  const envPath = path.resolve(process.cwd(), '.env');
  if (!fs.existsSync(envPath)) return;

  const content = fs.readFileSync(envPath, 'utf8');
  for (const rawLine of content.split(/\r?\n/)) {
    const line = rawLine.trim();
    if (!line || line.startsWith('#')) continue;

    const eqIndex = line.indexOf('=');
    if (eqIndex <= 0) continue;

    const key = line.slice(0, eqIndex).trim();
    if (!key || process.env[key] !== undefined) continue;

    let value = line.slice(eqIndex + 1).trim();
    if (
      (value.startsWith('"') && value.endsWith('"') && value.length >= 2) ||
      (value.startsWith("'") && value.endsWith("'") && value.length >= 2)
    ) {
      value = value.slice(1, -1);
    }

    process.env[key] = value;
  }
}

loadLocalEnvFile();

const seedUrl = process.env.DIRECT_URL || normalizeDatabaseUrl(process.env.DATABASE_URL);
const prisma = new PrismaClient(seedUrl ? { datasourceUrl: seedUrl } : undefined);

async function main() {
  console.log('🌱 Starting ApexSNBT Supabase Database Seeding...');

  // 1. Seed Verified UTBK Questions (54 items)
  let questionCount = 0;
  for (const q of SEED_QUESTIONS) {
    await prisma.question.upsert({
      where: { id: q.id },
      update: {
        subtest: q.subtest,
        topic: q.topic,
        subtopic: q.subtopic,
        questionType: q.questionType,
        promptHtml: q.promptHtml,
        options: q.options,
        correctAnswer: q.correctAnswer,
        explanationHtml: q.explanationHtml,
        difficultyIrtB: q.difficultyIrtB,
        discriminationA: q.discriminationA,
        guessingC: q.guessingC,
      },
      create: {
        id: q.id,
        subtest: q.subtest,
        topic: q.topic,
        subtopic: q.subtopic,
        questionType: q.questionType,
        promptHtml: q.promptHtml,
        options: q.options,
        correctAnswer: q.correctAnswer,
        explanationHtml: q.explanationHtml,
        difficultyIrtB: q.difficultyIrtB,
        discriminationA: q.discriminationA,
        guessingC: q.guessingC,
      },
    });
    questionCount++;
  }
  console.log(`📚 Seeded ${questionCount} Verified UTBK Questions across 7 Subtests.`);

  // 2. Seed PTN Programs & Cutoffs (batched in chunks of 10 for fast seeding)
  let ptnCount = 0;
  const chunkSize = 10;
  for (let i = 0; i < SEED_PTN_PROGRAMS.length; i += chunkSize) {
    const chunk = SEED_PTN_PROGRAMS.slice(i, i + chunkSize);
    await Promise.all(
      chunk.map((p) =>
        prisma.pTNProgram.upsert({
          where: { id: p.id },
          update: {
            universityName: p.universityName,
            facultyName: p.facultyName,
            programName: p.programName,
            category: p.category,
            quota: p.quota,
            applicantCount: p.applicantCount,
            estimatedCutoff: p.estimatedCutoff,
          },
          create: {
            id: p.id,
            universityName: p.universityName,
            facultyName: p.facultyName,
            programName: p.programName,
            category: p.category,
            quota: p.quota,
            applicantCount: p.applicantCount,
            estimatedCutoff: p.estimatedCutoff,
          },
        })
      )
    );
    ptnCount += chunk.length;
  }
  console.log(`🏛️ Seeded ${ptnCount} PTN Programs with Quota & Historical Cutoffs.`);

  // 3. Seed Demo Accounts ONLY when explicitly opted in or outside production
  const shouldSeedDemo =
    process.env.SEED_DEMO_USERS === 'true' || process.env.NODE_ENV !== 'production';

  if (shouldSeedDemo) {
    const studentRawPassword =
      process.env.SEED_STUDENT_PASSWORD ||
      (process.env.NODE_ENV !== 'production' ? 'utbk2025' : '');
    const adminRawPassword =
      process.env.SEED_ADMIN_PASSWORD ||
      (process.env.NODE_ENV !== 'production' ? 'adminutbk2027' : '');

    if (studentRawPassword) {
      const studentHash = await bcrypt.hash(studentRawPassword, 10);
      const defaultUser = await prisma.user.upsert({
        where: { email: 'pejuang@apexsnbt.id' },
        update: {
          role: 'STUDENT',
          passwordHash: studentHash,
        },
        create: {
          email: 'pejuang@apexsnbt.id',
          passwordHash: studentHash,
          fullName: 'Siswa Demo ApexSNBT',
          role: 'STUDENT',
          tier: 'FREE',
          targetUniversity: 'Universitas Indonesia',
          targetMajor: 'Ilmu Komputer',
        },
      });
      console.log(`👤 Seeded Demo Student: ${defaultUser.email}`);
    }

    if (adminRawPassword) {
      const adminHash = await bcrypt.hash(adminRawPassword, 10);
      const adminUser = await prisma.user.upsert({
        where: { email: 'admin@apexsnbt.id' },
        update: {
          role: 'ADMIN',
          tier: 'B2B',
          passwordHash: adminHash,
        },
        create: {
          email: 'admin@apexsnbt.id',
          passwordHash: adminHash,
          fullName: 'Administrator ApexSNBT',
          role: 'ADMIN',
          tier: 'B2B',
          targetUniversity: 'Institut Teknologi Bandung',
          targetMajor: 'Teknik Informatika',
        },
      });
      console.log(`👑 Seeded Demo Admin: ${adminUser.email}`);
    }
  } else {
    console.log('ℹ️ Skipping demo user seeding in production (set SEED_DEMO_USERS=true to enable).');
  }

  console.log('✅ Seeding completed successfully!');
}

main()
  .catch((e) => {
    console.error('❌ Seeding failed:', e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
