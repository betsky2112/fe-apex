-- CreateSchema
CREATE SCHEMA IF NOT EXISTS "public";

-- CreateEnum
CREATE TYPE "SubtestType" AS ENUM ('PENALARAN_UMUM', 'PENGETAHUAN_KUANTITATIF', 'PEMAHAMAN_BACAAN_MENULIS', 'PENGETAHUAN_PEMAHAMAN_UMUM', 'LITERASI_INDONESIA', 'LITERASI_INGGRIS', 'PENALARAN_MATEMATIKA');

-- CreateEnum
CREATE TYPE "QuestionType" AS ENUM ('SINGLE_CHOICE', 'COMPLEX_CHOICE', 'NUMERIC_INPUT');

-- CreateEnum
CREATE TYPE "ErrorCategory" AS ENUM ('CONCEPTUAL', 'CALCULATION', 'TIME_MANAGEMENT', 'CARELESS_READING');

-- CreateEnum
CREATE TYPE "CardState" AS ENUM ('NEW', 'LEARNING', 'REVIEW', 'RELEARNING');

-- CreateEnum
CREATE TYPE "UserRole" AS ENUM ('STUDENT', 'ADMIN', 'MENTOR');

-- CreateEnum
CREATE TYPE "UserTier" AS ENUM ('FREE', 'PRO', 'B2B');

-- CreateTable
CREATE TABLE "User" (
    "id" TEXT NOT NULL,
    "email" TEXT NOT NULL,
    "passwordHash" TEXT NOT NULL DEFAULT '',
    "fullName" TEXT NOT NULL,
    "role" "UserRole" NOT NULL DEFAULT 'STUDENT',
    "tier" "UserTier" NOT NULL DEFAULT 'FREE',
    "targetUniversity" TEXT,
    "targetMajor" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "User_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "Question" (
    "id" TEXT NOT NULL,
    "subtest" "SubtestType" NOT NULL,
    "topic" TEXT NOT NULL,
    "subtopic" TEXT NOT NULL,
    "questionType" "QuestionType" NOT NULL DEFAULT 'SINGLE_CHOICE',
    "promptHtml" TEXT NOT NULL,
    "options" JSONB NOT NULL,
    "correctAnswer" TEXT NOT NULL,
    "explanationHtml" TEXT NOT NULL,
    "difficultyIrtB" DOUBLE PRECISION NOT NULL DEFAULT 0.0,
    "discriminationA" DOUBLE PRECISION NOT NULL DEFAULT 1.0,
    "guessingC" DOUBLE PRECISION NOT NULL DEFAULT 0.2,
    "embedding" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "Question_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "DiagnosticSession" (
    "id" TEXT NOT NULL,
    "userId" TEXT NOT NULL,
    "packageCode" TEXT NOT NULL DEFAULT 'PAKET-UTBK',
    "examMode" TEXT NOT NULL DEFAULT 'sprint',
    "durationSeconds" INTEGER NOT NULL DEFAULT 1800,
    "questionIds" JSONB NOT NULL DEFAULT '[]',
    "draftAnswers" JSONB,
    "startedAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "completedAt" TIMESTAMP(3),
    "status" TEXT NOT NULL DEFAULT 'IN_PROGRESS',
    "totalIrtScore" DOUBLE PRECISION,
    "theta" DOUBLE PRECISION,
    "standardError" DOUBLE PRECISION,
    "accuracyPercentage" INTEGER,
    "subtestScores" JSONB,
    "metacognition" JSONB,
    "pacing" JSONB,
    "isLateSubmission" BOOLEAN NOT NULL DEFAULT false,

    CONSTRAINT "DiagnosticSession_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "SessionAnswer" (
    "id" TEXT NOT NULL,
    "sessionId" TEXT NOT NULL,
    "questionId" TEXT NOT NULL,
    "userResponse" TEXT NOT NULL,
    "isCorrect" BOOLEAN NOT NULL,
    "timeSpentSec" INTEGER NOT NULL,
    "confidence" TEXT NOT NULL DEFAULT 'MEDIUM',
    "isFatalBlindspot" BOOLEAN NOT NULL DEFAULT false,
    "isLuckyGuess" BOOLEAN NOT NULL DEFAULT false,
    "errorType" "ErrorCategory",
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "SessionAnswer_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "CbtTelemetryLog" (
    "id" TEXT NOT NULL,
    "sessionId" TEXT NOT NULL,
    "userId" TEXT NOT NULL,
    "eventType" TEXT NOT NULL,
    "metadata" JSONB,
    "recordedAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "CbtTelemetryLog_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "FSRSCard" (
    "id" TEXT NOT NULL,
    "userId" TEXT NOT NULL,
    "questionId" TEXT NOT NULL,
    "stability" DOUBLE PRECISION NOT NULL DEFAULT 2.0,
    "difficulty" DOUBLE PRECISION NOT NULL DEFAULT 5.0,
    "due" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "reps" INTEGER NOT NULL DEFAULT 0,
    "lapses" INTEGER NOT NULL DEFAULT 0,
    "state" "CardState" NOT NULL DEFAULT 'NEW',
    "lastReview" TIMESTAMP(3),
    "errorCategory" TEXT NOT NULL DEFAULT 'CONCEPTUAL',
    "isFatalBlindspot" BOOLEAN NOT NULL DEFAULT false,
    "isLuckyGuess" BOOLEAN NOT NULL DEFAULT false,
    "userLastResponse" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "FSRSCard_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "UserKnowledgeState" (
    "id" TEXT NOT NULL,
    "userId" TEXT NOT NULL,
    "subtest" "SubtestType" NOT NULL,
    "subtopic" TEXT NOT NULL,
    "masteryScore" DOUBLE PRECISION NOT NULL DEFAULT 0.0,
    "lastAssessedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "UserKnowledgeState_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "PTNProgram" (
    "id" TEXT NOT NULL,
    "universityName" TEXT NOT NULL,
    "facultyName" TEXT NOT NULL,
    "programName" TEXT NOT NULL,
    "category" TEXT NOT NULL,
    "quota" INTEGER NOT NULL,
    "applicantCount" INTEGER NOT NULL,
    "estimatedCutoff" DOUBLE PRECISION NOT NULL,

    CONSTRAINT "PTNProgram_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "UserPTNTarget" (
    "id" TEXT NOT NULL,
    "userId" TEXT NOT NULL,
    "ptnProgramId" TEXT NOT NULL,
    "preference" INTEGER NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "UserPTNTarget_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "PsychometricResult" (
    "id" TEXT NOT NULL,
    "userId" TEXT NOT NULL,
    "scoreR" INTEGER NOT NULL,
    "scoreI" INTEGER NOT NULL,
    "scoreA" INTEGER NOT NULL,
    "scoreS" INTEGER NOT NULL,
    "scoreE" INTEGER NOT NULL,
    "scoreC" INTEGER NOT NULL,
    "primaryCode" TEXT NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "PsychometricResult_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "SocraticUsageLog" (
    "id" TEXT NOT NULL,
    "userId" TEXT NOT NULL,
    "dateKey" TEXT NOT NULL,
    "count" INTEGER NOT NULL DEFAULT 0,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "SocraticUsageLog_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "User_email_key" ON "User"("email");

-- CreateIndex
CREATE INDEX "Question_subtest_topic_subtopic_idx" ON "Question"("subtest", "topic", "subtopic");

-- CreateIndex
CREATE INDEX "DiagnosticSession_userId_status_idx" ON "DiagnosticSession"("userId", "status");

-- CreateIndex
CREATE INDEX "SessionAnswer_sessionId_idx" ON "SessionAnswer"("sessionId");

-- CreateIndex
CREATE INDEX "SessionAnswer_questionId_idx" ON "SessionAnswer"("questionId");

-- CreateIndex
CREATE UNIQUE INDEX "SessionAnswer_sessionId_questionId_key" ON "SessionAnswer"("sessionId", "questionId");

-- CreateIndex
CREATE INDEX "CbtTelemetryLog_sessionId_eventType_idx" ON "CbtTelemetryLog"("sessionId", "eventType");

-- CreateIndex
CREATE INDEX "FSRSCard_userId_due_state_idx" ON "FSRSCard"("userId", "due", "state");

-- CreateIndex
CREATE UNIQUE INDEX "FSRSCard_userId_questionId_key" ON "FSRSCard"("userId", "questionId");

-- CreateIndex
CREATE INDEX "UserKnowledgeState_userId_subtest_idx" ON "UserKnowledgeState"("userId", "subtest");

-- CreateIndex
CREATE UNIQUE INDEX "UserKnowledgeState_userId_subtest_subtopic_key" ON "UserKnowledgeState"("userId", "subtest", "subtopic");

-- CreateIndex
CREATE INDEX "PTNProgram_universityName_programName_idx" ON "PTNProgram"("universityName", "programName");

-- CreateIndex
CREATE INDEX "UserPTNTarget_userId_preference_idx" ON "UserPTNTarget"("userId", "preference");

-- CreateIndex
CREATE UNIQUE INDEX "UserPTNTarget_userId_ptnProgramId_key" ON "UserPTNTarget"("userId", "ptnProgramId");

-- CreateIndex
CREATE UNIQUE INDEX "PsychometricResult_userId_key" ON "PsychometricResult"("userId");

-- CreateIndex
CREATE INDEX "SocraticUsageLog_userId_dateKey_idx" ON "SocraticUsageLog"("userId", "dateKey");

-- CreateIndex
CREATE UNIQUE INDEX "SocraticUsageLog_userId_dateKey_key" ON "SocraticUsageLog"("userId", "dateKey");

-- AddForeignKey
ALTER TABLE "DiagnosticSession" ADD CONSTRAINT "DiagnosticSession_userId_fkey" FOREIGN KEY ("userId") REFERENCES "User"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "SessionAnswer" ADD CONSTRAINT "SessionAnswer_sessionId_fkey" FOREIGN KEY ("sessionId") REFERENCES "DiagnosticSession"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "SessionAnswer" ADD CONSTRAINT "SessionAnswer_questionId_fkey" FOREIGN KEY ("questionId") REFERENCES "Question"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "CbtTelemetryLog" ADD CONSTRAINT "CbtTelemetryLog_sessionId_fkey" FOREIGN KEY ("sessionId") REFERENCES "DiagnosticSession"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "CbtTelemetryLog" ADD CONSTRAINT "CbtTelemetryLog_userId_fkey" FOREIGN KEY ("userId") REFERENCES "User"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "FSRSCard" ADD CONSTRAINT "FSRSCard_userId_fkey" FOREIGN KEY ("userId") REFERENCES "User"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "FSRSCard" ADD CONSTRAINT "FSRSCard_questionId_fkey" FOREIGN KEY ("questionId") REFERENCES "Question"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "UserKnowledgeState" ADD CONSTRAINT "UserKnowledgeState_userId_fkey" FOREIGN KEY ("userId") REFERENCES "User"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "UserPTNTarget" ADD CONSTRAINT "UserPTNTarget_userId_fkey" FOREIGN KEY ("userId") REFERENCES "User"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "UserPTNTarget" ADD CONSTRAINT "UserPTNTarget_ptnProgramId_fkey" FOREIGN KEY ("ptnProgramId") REFERENCES "PTNProgram"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "PsychometricResult" ADD CONSTRAINT "PsychometricResult_userId_fkey" FOREIGN KEY ("userId") REFERENCES "User"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "SocraticUsageLog" ADD CONSTRAINT "SocraticUsageLog_userId_fkey" FOREIGN KEY ("userId") REFERENCES "User"("id") ON DELETE CASCADE ON UPDATE CASCADE;

