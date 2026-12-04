# 🚀 ApexSNBT - Production Deployment Runbook (Vercel + Supabase)
**Target Architecture:** Fullstack Next.js 16.3 (App Router + Route Handlers) on Vercel + Supabase PostgreSQL  
**Stack:** Next.js 16.3 / React 19 / TypeScript / Prisma ORM / Supabase PostgreSQL  
**Vercel Root Directory:** `fe`  
**Version:** 2.0.0-SERVERLESS  

---

## 📑 Daftar Isi
1. [Setup Database Supabase PostgreSQL](#1-setup-database-supabase-postgresql)
2. [Migrasi Skema & Seeding Database](#2-migrasi-skema--seeding-database)
3. [Konfigurasi Project Vercel (Monorepo `fe/`)](#3-konfigurasi-project-vercel-monorepo-fe)
4. [Environment Variables Management Matrix](#4-environment-variables-management-matrix)
5. [Deployment Execution (Git vs Vercel CLI)](#5-deployment-execution)
6. [Post-Deployment Verification & Smoke Testing](#6-post-deployment-verification--smoke-testing)

---

## 1. Setup Database Supabase PostgreSQL

1. Buat project baru di **Supabase Dashboard** (pilih region terdekat, misal **Singapore `ap-southeast-1`**).
2. Buka **Project Settings > Database > Connection String**:
   - **Transaction Pooler (Port `6543`)** → digunakan untuk `DATABASE_URL` (runtime Vercel Serverless):
     ```text
     postgresql://postgres.[PROJECT-REF]:[PASSWORD]@aws-0-ap-southeast-1.pooler.supabase.com:6543/postgres?pgbouncer=true&connection_limit=1
     ```
   - **Session / Direct Connection (Port `5432`)** → digunakan untuk `DIRECT_URL` (menjalankan Prisma migrations):
     ```text
     postgresql://postgres.[PROJECT-REF]:[PASSWORD]@aws-0-ap-southeast-1.pooler.supabase.com:5432/postgres
     ```

> **Catatan Penting Supabase Free Tier:**  
> Supabase Free Tier dapat melakukan *auto-pause* jika tidak ada aktivitas selama 7 hari. Anda dapat mengaktifkan cron ping harian ke `/api/health` atau menekan **Resume** di Dashboard Supabase bila project sempat paused.

---

## 2. Migrasi Skema & Seeding Database

Jalankan dari direktori `fe/` pada workstation lokal (dengan `DATABASE_URL` dan `DIRECT_URL` mengarah ke Supabase):

```bash
cd fe
npm ci

# 1. Generate Prisma Client
npx prisma generate

# 2. Terapkan migrasi tabel ke Supabase PostgreSQL
npx prisma migrate deploy

# 3. Isi data awal 54 butir soal UTBK & 7 program studi PTN
npm run prisma:seed
```

*(Opsional)* Jika ingin ikut membuat akun demo (`pejuang@apexsnbt.id` dan `admin@apexsnbt.id`) pada database staging/dev:
```bash
SEED_DEMO_USERS=true SEED_STUDENT_PASSWORD="<pass>" SEED_ADMIN_PASSWORD="<pass>" npm run prisma:seed
```

---

## 3. Konfigurasi Project Vercel (Monorepo `fe/`)

Saat menghubungkan repository di **Vercel Dashboard**:
- **Root Directory:** Set ke `fe`
- **Framework Preset:** `Next.js`
- **Build Command:** `npm run build` *(otomatis menjalankan `prisma generate && next build`)*
- **Install Command:** `npm ci`
- **Node.js Version:** `20.x` atau `22.x`

### Ignored Build Step (Opsional)
Pada **Settings > Git > Ignored Build Step**, gunakan custom script berikut agar perubahan di luar `fe/` tidak memicu build sia-sia:
```bash
git diff --quiet HEAD^ HEAD ./
```

---

## 4. Environment Variables Management Matrix

Daftarkan variabel berikut di **Vercel Dashboard > Settings > Environment Variables**:

| Variable Name | Wajib (Prod) | Nilai / Contoh | Keterangan |
| :--- | :---: | :--- | :--- |
| `DATABASE_URL` | ✅ | `postgresql://...?pgbouncer=true&connection_limit=1` | URL Transaction Pooler Supabase (`:6543`) |
| `DIRECT_URL` | ✅ | `postgresql://...:5432/postgres` | URL Direct/Session Supabase (`:5432`) |
| `JWT_SECRET` | ✅ | *(Random string ≥ 32 karakter)* | Secret penandatangan cookie sesi JWT (`HttpOnly`) |
| `ADMIN_BOOTSTRAP_KEY` | ✅ | *(Random key rahasia)* | Key opsional untuk mendaftarkan akun `ADMIN` awal |
| `LLM_PROVIDER` | ✅ | `openai` / `anthropic` / `mock` | Provider Socratic AI Mentor |
| `OPENAI_API_KEY` | Opsional | `sk-proj-...` | Wajib jika `LLM_PROVIDER=openai` |
| `ANTHROPIC_API_KEY` | Opsional | `sk-ant-...` | Wajib jika `LLM_PROVIDER=anthropic` |
| `ALLOW_DEMO_UPGRADE` | Opsional | `false` | Set `false` di production (kecuali untuk demo/UAT) |
| `NEXT_PUBLIC_API_URL` | ✅ | `""` *(kosong)* | Same-origin `/api/*` di Vercel |
| `NEXT_PUBLIC_APP_ENV` | ✅ | `production` / `preview` | Penanda environment |
| `NEXT_PUBLIC_ENABLE_ANALYTICS` | Opsional | `true` / `false` | Pengaktifan Vercel Analytics |

---

## 5. Deployment Execution

### Opsi A: Git-Driven Deployment
Push branch `main` ke GitHub. Vercel akan otomatis menjalankan `npm ci`, `prisma generate`, dan `next build`.

### Opsi B: Vercel CLI Deployment
```bash
npm install -g vercel@latest
vercel login
cd fe
vercel link
vercel pull --environment=production
vercel deploy --prod
```

---

## 6. Post-Deployment Verification & Smoke Testing

1. **Healthcheck Database & API:**
   ```bash
   curl -s https://<domain-anda>/api/health
   # Ekspektasi HTTP 200: {"status":"ok","database":"connected","provider":"Supabase PostgreSQL",...}
   ```
2. **Alur Auth & Cookie `HttpOnly`:**
   - Daftar akun siswa baru → pastikan `Set-Cookie: apex_session=...; HttpOnly; Secure; SameSite=Lax` aktif dan refresh halaman tetap login.
3. **Alur CBT, Buku Dosa, Kompas PTN, Radar, & Socratic AI:**
   - Mulai Sprint 14 Soal → submit → pastikan skor IRT 3PL, Radar Kognitif, dan kartu Buku Dosa FSRS tersimpan permanen di Supabase (tetap ada setelah refresh).
   - Uji Socratic AI Mentor dan verifikasi kuota harian tercatat di `SocraticUsageLog`.
   - Uji Kompas PTN menyimpan pilihan target dan hasil RIASEC ke akun siswa.
4. **Alur Portal Admin:**
   - Login sebagai `ADMIN` dan pastikan daftar siswa, riwayat sesi, serta stats DB menampilkan data riil dari Supabase.
