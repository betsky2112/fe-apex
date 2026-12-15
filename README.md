# ApexSNBT — Autonomous UTBK SNBT Preparation & Admissions Platform

**ApexSNBT** adalah platform fullstack persiapan UTBK SNBT berbasis **Item Response Theory (IRT 3PL)**, **FSRS v5 Spaced Repetition**, **Socratic AI Mentor**, serta **Kompas Peluang PTN & Tes Minat Bakat RIASEC**.

Dibangun menggunakan **Next.js 16 (App Router + Route Handlers)**, **React 19**, **TypeScript**, **Prisma ORM**, **Supabase PostgreSQL**, dan **Vitest**.

---

## Daftar Isi

1. [Panduan Penggunaan Aplikasi (Pengguna & Admin)](#1-panduan-penggunaan-aplikasi-pengguna--admin)
   - [Akses Halaman & Akun](#akses-halaman--akun)
   - [Perbedaan Tier Akun](#perbedaan-tier-akun)
   - [Alur Belajar Siswa (Step-by-Step)](#alur-belajar-siswa-step-by-step)
   - [Portal Admin & Mentor](#portal-admin--mentor)
2. [Panduan Instalasi & Menjalankan Secara Lokal (Developer)](#2-panduan-instalasi--menjalankan-secara-lokal-developer)
3. [Daftar Script NPM](#3-daftar-script-npm)
4. [Arsitektur Folder & Ringkasan Endpoint API](#4-arsitektur-folder--ringkasan-endpoint-api)
5. [Deployment ke Production (Vercel + Supabase)](#5-deployment-ke-production-vercel--supabase)
6. [Troubleshooting Umum](#6-troubleshooting-umum)

---

## 1. Panduan Penggunaan Aplikasi (Pengguna & Admin)

### Akses Halaman & Akun

1. Buka aplikasi di browser (misalnya domain production Vercel atau `http://localhost:3000` saat lokal).
2. Anda akan melihat **Halaman Depan (Landing Page)** yang menjelaskan fitur utama platform. Klik tombol masuk ke **Dashboard** (atau buka langsung dengan `#dashboard` / `?view=dashboard`).
3. **Daftar & Masuk Akun:**
   - Klik **Daftar** untuk membuat akun siswa baru dengan mengisi nama lengkap, email, kata sandi (minimal 6 karakter), serta target PTN dan program studi impian.
   - Klik **Masuk (Login)** jika sudah memiliki akun. Autentikasi menggunakan cookie sesi aman (`HttpOnly`), sehingga progres ujian, Buku Dosa, dan target PTN tersimpan permanen di database.

### Perbedaan Tier Akun

| Fitur | `FREE` | `PRO` | `B2B` / `ADMIN` |
| :--- | :---: | :---: | :---: |
| **Drill Subtes (10 menit)** | Ya | Ya | Ya |
| **Sprint 14 Soal (30 menit, 2 soal × 7 subtes)** | Ya | Ya | Ya |
| **Simulasi Akbar 54 Soal (195 menit)** | Tidak | Ya | Ya |
| **Kuota Socratic AI Mentor** | 3 chat / hari | 50 chat / hari | 50 chat / hari |
| **Buku Dosa (FSRS v5), Kompas PTN, & Radar Kognitif** | Ya | Ya | Ya |
| **Portal Admin (Monitoring & Bulk Import)** | Tidak | Tidak | Ya (`ADMIN`) |

---

### Alur Belajar Siswa (Step-by-Step)

Agar hasil belajar optimal, ikuti alur 4 modul utama di sidebar dashboard berikut secara berurutan:

#### Langkah 1: Latihan & Ujian di **Simulasi UTBK** (`cbt`)
1. Pilih salah satu dari **3 mode ujian**:
   - **Drill Subtes (`10 menit`)**: Latihan fokus pada 1 dari 7 subtes UTBK (`Penalaran Umum`, `Pengetahuan Kuantitatif`, `Pemahaman Bacaan & Menulis`, `Pengetahuan & Pemahaman Umum`, `Literasi Bahasa Indonesia`, `Literasi Bahasa Inggris`, `Penalaran Matematika`).
   - **Sprint (`30 menit`)**: Paket cepat berisi **14 soal** (2 soal dari masing-masing 7 subtes). Cocok untuk pemanasan harian dan pemetaan awal.
   - **Simulasi Akbar (`195 menit`)**: Simulasi lengkap **54 soal** lintas seluruh subtes *(tersedia untuk paket PRO/Admin)*.
2. Saat mengerjakan soal:
   - Pilih jawaban yang paling tepat, lalu tandai **Tingkat Keyakinan (*Confidence*)**: `HIGH` (Yakin), `MEDIUM` (Cukup Yakin), atau `LOW` (Ragu). Data ini dipakai sistem untuk mendeteksi:
     - **Fatal Blindspot**: merasa sangat yakin (`HIGH`) tetapi jawaban salah.
     - **Lucky Guess**: merasa ragu (`LOW`) tetapi kebetulan benar.
   - Jika buntu, buka **Socratic AI Mentor** untuk mendapatkan petunjuk konsep bertahap *(4-tier scaffolding)* tanpa langsung membocorkan kunci jawaban.
3. Klik **Submit** setelah selesai. Sistem akan menampilkan:
   - **Skor IRT 3PL** (skala `200–900`), nilai kemampuan $\theta$, serta akurasi per subtes.
   - **Analisis Metakognisi & Pacing** (kecepatan rata-rata per soal, *rush guess*, dan *freeze*).
   - **Evaluasi Target PTN** otomatis terhadap jurusan impian Anda.

#### Langkah 2: Tinjau Kesalahan di **Buku Dosa** (`vault`)
1. Setiap soal yang salah, *Fatal Blindspot*, atau *Lucky Guess* dari sesi simulasi otomatis masuk ke antrean **Buku Dosa** berbasis algoritma **FSRS v5 Spaced Repetition**.
2. Gunakan filter **`Jatuh Tempo`** untuk mengerjakan kartu yang memang waktunya diulang hari ini, atau **`Semua Kartu`** untuk melihat seluruh koleksi kesalahan Anda.
3. Jawab ulang soal, baca pembahasan lengkap, lalu berikan rating ingatan FSRS agar sistem menjadwalkan pengulangan berikutnya secara adaptif.

#### Langkah 3: Ukur Peluang di **Kompas PTN** (`ptn`)
1. Cari universitas dan program studi tujuan di katalog PTN.
2. Hitung estimasi peluang lolos berdasarkan skor IRT Anda, daya tampung, jumlah peminat, dan estimasi *passing grade* (*Sigmoid Probability Model*). Hasil diklasifikasikan ke dalam zona **`SAFE`**, **`TARGET`**, atau **`AMBITIOUS`**.
3. Simpan program studi pilihan ke daftar target Anda, dan isi **Tes Minat Bakat RIASEC** untuk memperoleh rekomendasi kecocokan bidang studi.

#### Langkah 4: Evaluasi Progres di **Radar Kognitif** (`radar`)
1. Pantau grafik perkembangan skor IRT dari waktu ke waktu, tingkat penguasaan di 7 subtes UTBK, serta kalibrasi metakognisi.
2. Di bagian atas dashboard, **Study Motivation Bar** mencatat **Streak Belajar Harian (WIB)**, total XP, dan level belajar Anda.
3. Anda bisa langsung klik pintasan **Drill** pada subtes yang masih lemah dari Radar Kognitif untuk langsung berlatih di subtes tersebut.

---

### Portal Admin & Mentor

Pengguna dengan peran **`ADMIN`** (didaftarkan menggunakan `ADMIN_BOOTSTRAP_KEY` yang valid pada server) akan otomatis diarahkan ke **Portal Admin**, yang memiliki 4 tab utama:
1. **Monitoring Siswa**: melihat daftar siswa, riwayat sesi simulasi, skor IRT, akurasi, kalibrasi metakognisi, serta daftar *Fatal Blindspot* & *Lucky Guess* siswa.
2. **Upload Bank Soal**: impor massal butir soal UTBK (format JSON) lengkap dengan parameter IRT 3PL (`difficultyIrtB`, `discriminationA`, `guessingC`).
3. **Upload Prodi / Kuota PTN**: impor atau pembaruan massal data program studi, kuota, jumlah pendaftar, dan estimasi cutoff PTN.
4. **Statistik Sistem**: memantau jumlah soal per subtes, total program studi, total pengguna, sesi aktif, dan status koneksi database.

---

## 2. Panduan Instalasi & Menjalankan Secara Lokal (Developer)

### Prasyarat
- **Node.js** `20.x` atau `22.x`
- **npm** (bawaan Node.js)
- Database **PostgreSQL** (disarankan menggunakan **Supabase PostgreSQL** atau PostgreSQL lokal)

### Langkah Setup

1. **Masuk ke direktori `fe` dan install dependensi:**
   ```bash
   cd fe
   npm ci
   ```

2. **Buat file environment `.env` di dalam folder `fe/`:**
   File `.env` sudah dilindungi `.gitignore` sehingga tidak akan pernah naik ke GitHub. Isi dengan template berikut (sesuaikan nilai placeholder dengan kredensial Anda):

   ```env
   # Database Supabase PostgreSQL
   # Gunakan port :6543 (Transaction Pooler) untuk DATABASE_URL
   DATABASE_URL="postgresql://postgres.[PROJECT-REF]:[PASSWORD]@aws-0-ap-southeast-1.pooler.supabase.com:6543/postgres?pgbouncer=true&connection_limit=1"
   # Gunakan port :5432 (Direct/Session) untuk DIRECT_URL (Prisma Migrate)
   DIRECT_URL="postgresql://postgres.[PROJECT-REF]:[PASSWORD]@aws-0-ap-southeast-1.pooler.supabase.com:5432/postgres"

   # Security & Auth Secrets (wajib >= 32 karakter acak di production)
   JWT_SECRET="<min-32-char-random-secret>"
   ADMIN_BOOTSTRAP_KEY="<secret-untuk-registrasi-admin>"

   # Socratic AI Provider: mock | openai | anthropic
   LLM_PROVIDER="mock"
   OPENAI_API_KEY=""
   ANTHROPIC_API_KEY=""

   # Feature Flags & Demo Controls
   ALLOW_DEMO_UPGRADE="false"
   SEED_DEMO_USERS="false"

   # Frontend Public Config (kosongkan NEXT_PUBLIC_API_URL untuk same-origin /api/*)
   NEXT_PUBLIC_API_URL=""
   NEXT_PUBLIC_APP_ENV="development"
   NEXT_PUBLIC_ENABLE_ANALYTICS="false"
   ```

3. **Generate Prisma Client, jalankan migrasi, dan isi data awal (soal & PTN):**
   ```bash
   npx prisma generate
   npx prisma migrate deploy
   npm run prisma:seed
   ```
   *(Opsional — hanya untuk dev/staging)* Jika ingin sekalian membuat akun demo (`pejuang@apexsnbt.id` dan `admin@apexsnbt.id`):
   ```bash
   SEED_DEMO_USERS=true SEED_STUDENT_PASSWORD="<password-siswa>" SEED_ADMIN_PASSWORD="<password-admin>" npm run prisma:seed
   ```

4. **Jalankan server pengembangan:**
   ```bash
   npm run dev
   ```
   Buka [http://localhost:3000](http://localhost:3000) di browser, dan cek status backend/database di [http://localhost:3000/api/health](http://localhost:3000/api/health).

---

## 3. Daftar Script NPM

| Script | Perintah | Fungsi |
| :--- | :--- | :--- |
| `npm run dev` | `next dev` | Menjalankan Next.js development server di port `3000` |
| `npm run build` | `prisma generate && next build` | Generate Prisma Client dan build aplikasi production |
| `npm run start` | `next start` | Menjalankan hasil build production |
| `npm run lint` | `eslint` | Memeriksa aturan linting kode |
| `npm test` | `vitest run` | Menjalankan seluruh unit & security test server-side |
| `npm run prisma:generate` | `prisma generate` | Generate ulang Prisma Client dari `prisma/schema.prisma` |
| `npm run prisma:migrate:deploy` | `prisma migrate deploy` | Menerapkan migrasi database ke PostgreSQL |
| `npm run prisma:push` | `prisma db push` | Sinkronisasi skema Prisma langsung ke DB (untuk dev cepat) |
| `npm run prisma:seed` | `tsx prisma/seed.ts` | Mengisi bank soal UTBK dan katalog program studi PTN |

---

## 4. Arsitektur Folder & Ringkasan Endpoint API

### Struktur Direktori Utama
```text
fe/
├── prisma/
│   ├── schema.prisma           # Skema database PostgreSQL (User, Question, ExamSession, ErrorVaultCard, dll.)
│   ├── migrations/             # File migrasi SQL
│   └── seed.ts                 # Seeder bank soal & prodi PTN
├── src/
│   ├── app/
│   │   ├── api/                # Route Handlers (Backend serverless Next.js)
│   │   ├── layout.tsx          # Root layout & Vercel Analytics
│   │   └── page.tsx            # Entry point UI (Landing Page & Dashboard)
│   ├── components/             # Komponen UI (CBT, Buku Dosa, Kompas PTN, Radar, Admin, Socratic)
│   ├── context/                # AuthContext (state autentikasi & modal)
│   ├── lib/                    # API client (apiClient)
│   └── server/
│       ├── auth.ts             # JWT (jose) + HttpOnly Cookie + RBAC guards
│       ├── db.ts & dbUrl.ts    # Prisma singleton & normalisasi URL Supabase PgBouncer
│       ├── engines/            # Engine IRT 3PL, FSRS v5, Socratic Guardrail, PTN, & Streak/XP
│       ├── services/           # LlmService (OpenAI, Anthropic, & Mock fallback)
│       └── __tests__/          # Suite pengujian Vitest
├── DEPLOYMENT_RUNBOOK.md       # Panduan teknis deployment production
└── vercel.json                 # Security headers (CSP, HSTS, X-Frame-Options) & cache rules
```

### Ringkasan API Route Handlers (`/api/*`)

| Grup | Endpoint | Keterangan |
| :--- | :--- | :--- |
| **Health** | `GET /api/health` | Cek status aplikasi dan koneksi database |
| **Auth** | `POST /api/auth/register`, `POST /api/auth/login`, `POST /api/auth/logout`, `GET /api/auth/me`, `POST /api/auth/upgrade` | Registrasi, login cookie `HttpOnly`, profil sesi, & upgrade tier |
| **CBT** | `GET /api/cbt/questions`, `POST /api/cbt/session/start`, `POST /api/cbt/session/heartbeat`, `POST /api/cbt/session/submit`, `GET /api/cbt/progress`, `GET /api/cbt/radar` | Pengambilan soal, manajemen sesi ujian, penilaian IRT 3PL, progres streak/XP, & radar |
| **Buku Dosa** | `GET /api/vault/cards`, `POST /api/vault/review`, `DELETE /api/vault/clear` | Daftar kartu FSRS, pembaruan jadwal review, & reset kartu |
| **Kompas PTN** | `GET /api/ptn/programs`, `GET/POST/DELETE /api/ptn/target`, `POST /api/ptn/calculate-probability`, `GET/POST /api/ptn/riasec` | Katalog PTN, target pilihan, kalkulasi peluang Sigmoid, & profil RIASEC |
| **Socratic AI** | `POST /api/socratic/chat` | Bimbingan AI bertahap anti-spoiler dengan kuota harian |
| **Admin** | `GET /api/admin/stats`, `GET /api/admin/students`, `POST /api/admin/questions/bulk-import`, `POST /api/admin/ptn/bulk-import` | Monitoring siswa, statistik sistem, & bulk import *(khusus role `ADMIN`)* |

---

## 5. Deployment ke Production (Vercel + Supabase)

1. Hubungkan repositori ke **Vercel Dashboard** dengan **Root Directory** diatur ke `fe`.
2. Daftarkan seluruh environment variable (`DATABASE_URL`, `DIRECT_URL`, `JWT_SECRET`, `ADMIN_BOOTSTRAP_KEY`, `LLM_PROVIDER`, dll.) langsung di **Vercel Dashboard → Project Settings → Environment Variables**. **Jangan pernah menyimpan file `.env` atau kredensial asli di GitHub.**
3. Untuk panduan langkah demi langkah migrasi database, matriks environment variable, dan smoke testing pasca-deploy, baca [DEPLOYMENT_RUNBOOK.md](./DEPLOYMENT_RUNBOOK.md).

---

## 6. Troubleshooting Umum

- **Error koneksi Prisma saat runtime Serverless / password mengandung karakter `@`:**
  Pastikan `DATABASE_URL` menggunakan port `:6543` (Supabase Transaction Pooler). Helper `normalizeDatabaseUrl` di `src/server/dbUrl.ts` otomatis menambahkan `?pgbouncer=true&connection_limit=1` tanpa merusak password yang mengandung karakter khusus.
- **Error `JWT_SECRET environment variable must be set and at least 32 characters in production`:**
  Di environment production, `JWT_SECRET` wajib diisi minimal 32 karakter acak.
- **Ingin mengetes Socratic AI Mentor tanpa API key OpenAI/Anthropic:**
  Set `LLM_PROVIDER="mock"` di `.env` lokal untuk menggunakan engine Socratic bawaan tanpa biaya API eksternal.
- **Database Supabase Free Tier tidak merespons setelah lama tidak dipakai:**
  Supabase Free Tier otomatis *pause* setelah ~7 hari tanpa aktivitas. Buka Supabase Dashboard lalu klik **Resume** pada project Anda.
