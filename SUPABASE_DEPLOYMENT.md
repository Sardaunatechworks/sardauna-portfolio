# Supabase & Vercel Deployment Guide
## Muhammad Auwal Abubakar Personal Portfolio 2.0

This portfolio runs **100% on Supabase** (PostgreSQL Database, Row-Level Security, Supabase Auth, and Supabase Storage) paired with a static/serverless React + Vite frontend on **Vercel**—completely eliminating custom cPanel/WhoGoHost API subdomains, PHP maintenance, and SSL certificate drift.

---

## Step 1: Create or Open Your Supabase Project

1. Sign in to [Supabase Dashboard](https://supabase.com/dashboard) and create a project (or open your existing project).
2. Navigate to **Project Settings → API** and copy:
   - **Project URL** (`https://<project-ref>.supabase.co`)
   - **Project API Key** (`anon` `public` key or `sb_publishable_...` key)

---

## Step 2: Run the Database Schema, RLS Policies, Storage & Seed Script

1. In the Supabase Dashboard sidebar, open **SQL Editor → New Query**.
2. Copy and paste the full contents of [`supabase_seed.sql`](./supabase_seed.sql) (or run [`supabase/migrations/20261207000000_portfolio_v2_schema.sql`](./supabase/migrations/20261207000000_portfolio_v2_schema.sql) followed by [`supabase/seed.sql`](./supabase/seed.sql)).
3. Click **Run**.

This idempotent script automatically sets up:
- **Tables:** `personal_info`, `experience`, `projects` (with full case-study fields), `skills` (categorized), `certifications`, `community_activities`, `articles`, `contact_messages`, and `site_settings`.
- **Row-Level Security (RLS):**
  - Anonymous visitors can `SELECT` published portfolio content and `INSERT` into `contact_messages` (write-only—visitors cannot read inbox messages).
  - Authenticated admins have full `SELECT / INSERT / UPDATE / DELETE` access across all tables and the contact inbox.
- **Storage Bucket (`portfolio-uploads`):** Public read for optimized image delivery, authenticated-only upload/update/delete for profile photos and project screenshots.
- **Seed Data:** Populates all Portfolio 2.0 baseline records.

---

## Step 3: Create Your Admin Account in Supabase Auth

1. In Supabase Dashboard, go to **Authentication → Users → Add user → Create new user**.
2. Enter your admin email (e.g. `contact.sardaunatech@gmail.com`), a strong password, and check **Auto Confirm User**.
3. Go to **Authentication → Providers → Email** (or **Authentication → Sign In / Up**) and **disable "Allow new users to sign up"** so only your explicitly created admin user can ever authenticate.

---

## Step 4: Configure Local & Vercel Environment Variables

### Local Development
Copy `.env.example` to `.env`:
```bash
cp .env.example .env
```
Fill in your Supabase credentials:
```ini
VITE_SUPABASE_URL=https://your-project-ref.supabase.co
VITE_SUPABASE_ANON_KEY=your-supabase-anon-key
```
Start Vite:
```bash
npm run dev
```

### Vercel Production Deployment
1. In your **Vercel Project → Settings → Environment Variables**:
   - **Remove** the legacy `VITE_API_BASE_URL` variable if it exists.
   - **Add** `VITE_SUPABASE_URL` = `https://your-project-ref.supabase.co`
   - **Add** `VITE_SUPABASE_ANON_KEY` = `your-supabase-anon-key`
   - *(Optional)* Add `EMAIL_USER`, `EMAIL_PASS`, and `RECEIVER_EMAIL` if you also want `/api/contact` to dispatch Gmail notifications alongside storing messages in Supabase `contact_messages`.
2. Trigger a **Redeploy** in Vercel so Vite bundles your Supabase credentials.
3. Visit `/admin` on your live domain (`https://muhammad.sardaunatechlabs.com.ng/admin`) and sign in with your Supabase Auth credentials.
