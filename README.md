# VouchStudio — Client Testimonial Management Platform

A production-ready client testimonial collection, moderation, and publishing platform built for a freelance web development business using **React**, **TypeScript**, **Vite**, **Tailwind CSS**, **Supabase** (PostgreSQL, Auth, RLS, Edge Functions), and **Vercel**.

---

## 1. Project Overview

Clients receive a single reusable review link (`/review`) after completing a project. Every submitted testimonial is validated on both client and server, rate-limited, protected against spam, and stored with a `pending` status. Only authenticated, provisioned administrators can inspect, edit, approve, reject, or delete testimonials in `/admin`, and only `approved` testimonials are ever exposed on the public site (`/` and `/testimonials`).

---

## 2. Features

### Public Website
- **Editorial Homepage (`/`)**: Clear value proposition, custom SVG illustration, live aggregate statistics (`get_public_testimonial_stats`), featured approved testimonials, and clear calls to action.
- **Reusable Review Submission (`/review`)**: Distraction-free form with keyboard- and mouse-accessible 5-star rating, Zod validation, character counter (10–500 chars), publication consent checkbox, and honeypot spam trap.
- **Confirmation Page (`/review/success`)**: Confirms submission without exposing internal submission IDs.
- **Public Testimonials Directory (`/testimonials`)**: Displays approved testimonials only, with rating filter, sorting (`Newest`, `Oldest`, `Highest rated`), pagination, loading skeletons, empty states, and error recovery.

### Admin Dashboard & Security
- **Provisioned Admin Auth (`/admin/login`)**: Email/password sign-in via Supabase Authentication with no public registration. Session checks verify `profiles.role = 'admin'` on both client and database layers.
- **Overview Dashboard (`/admin`)**: Real-time counts (Total, Pending, Approved, Rejected, Average Rating), one-click reusable review link copy, and searchable/filterable recent submissions table.
- **Full Testimonial Management (`/admin/testimonials`, `/pending`, `/approved`, `/rejected`)**: Search, status/rating filters, sorting, pagination, detail modal with audit history, edit modal, approve/reject/delete confirmation dialogs, and toast notifications.
- **Settings & Audit Log Viewer (`/admin/settings`)**: Profile name update, password change, review link copy, and recent audit log table.
- **Database Security (`supabase/testimonials.sql`)**: Strict RLS + `FORCE ROW LEVEL SECURITY` on all tables, column-restricted `anon` read access to approved rows only, role-escalation prevention triggers, automatic review metadata tracking, and append-only `audit_logs` triggers.
- **Edge Function (`supabase/functions/submit-testimonial/index.ts`)**: Origin-checked CORS, payload size guard, Zod validation, honeypot check, IP-hash rate limiting (5/hour), duplicate submission protection (24h window), and mass-assignment-safe `service_role` insert with forced `status = 'pending'`.

---

## 3. Technology Stack

- **Frontend**: React 19, TypeScript (strict mode), Vite 6, Tailwind CSS 4, React Router DOM 7, Lucide React, React Hook Form, Zod, TanStack Query 5
- **Backend & Database**: Supabase PostgreSQL, Supabase Auth, Row Level Security (RLS), Supabase Edge Functions (Deno)
- **Testing & Quality**: Vitest, React Testing Library, ESLint 9, TypeScript compiler (`tsc --noEmit`)
- **Hosting**: Vercel (SPA with `vercel.json` rewrites & security headers) + Supabase

---

## 4. Project Structure

```text
├── src/
│   ├── app/
│   │   ├── App.tsx
│   │   ├── router.tsx
│   │   └── providers/
│   ├── components/
│   │   ├── layout/
│   │   ├── shared/
│   │   └── ui/
│   ├── features/
│   │   ├── auth/
│   │   └── testimonials/
│   │       ├── components/
│   │       ├── hooks/
│   │       ├── schemas/
│   │       └── services/
│   ├── lib/
│   │   ├── constants/
│   │   ├── supabase/
│   │   └── utils/
│   ├── pages/
│   │   ├── admin/
│   │   └── public/
│   ├── styles/
│   └── types/
├── supabase/
│   ├── config.toml
│   ├── functions/
│   │   └── submit-testimonial/
│   │       └── index.ts
│   └── testimonials.sql
├── tests/
├── .env.example
├── vercel.json
└── package.json
```

---

## 5. Local Installation

Prerequisites: Node.js `>= 20` and npm `>= 10`.

```bash
git clone <your-repo-url>
cd feedback-website
npm install
```

*(On Windows PowerShell if `npm.ps1` execution is restricted, use `npm.cmd`.)*

---

## 6. Environment Configuration

Copy `.env.example` to `.env`:

```bash
cp .env.example .env
```

Fill in the public client variables:

```env
VITE_SUPABASE_URL=https://your-project-ref.supabase.co
VITE_SUPABASE_PUBLISHABLE_KEY=your-supabase-anon-or-publishable-key
VITE_BRAND_NAME=VouchStudio
```

> **Security note:** Never place your `SUPABASE_SERVICE_ROLE_KEY` in `.env` or any `VITE_*` variable.

---

## 7. Supabase Setup

1. Create a new project in the [Supabase Dashboard](https://supabase.com/dashboard).
2. In **Authentication -> Providers -> Email**, keep email/password enabled and **disable public sign-ups** ("Allow new users to sign up" = Off) so only provisioned admins can authenticate.
3. Copy your Project URL and Publishable/Anon key into `.env`.

---

## 8. Database Initialization

1. Open the **SQL Editor** in your Supabase Dashboard.
2. Paste and run the entire contents of [`supabase/testimonials.sql`](supabase/testimonials.sql).
3. Verify that all four tables (`profiles`, `testimonials`, `audit_logs`, `submission_rate_limits`) and RLS policies are created without errors.

---

## 9. Admin Account Provisioning

1. In Supabase Dashboard -> **Authentication -> Users**, click **Add user -> Create new user** and enter your admin email and strong password.
2. Copy the created user's **User UID**.
3. Run the following in the **SQL Editor** (replacing the UUID and name):

```sql
INSERT INTO public.profiles (id, full_name, role)
VALUES ('YOUR-USER-UUID-HERE', 'Your Name', 'admin')
ON CONFLICT (id) DO UPDATE
SET role = 'admin', full_name = EXCLUDED.full_name;
```

---

## 10. Edge Function Deployment

Install or run the Supabase CLI (`npx supabase`) and link your project:

```bash
npx supabase login
npx supabase link --project-ref your-project-ref
```

Set Edge Function secrets (restrict `ALLOWED_ORIGINS` to your local dev URL and production Vercel domain):

```bash
npx supabase secrets set ALLOWED_ORIGINS="http://localhost:5173,https://your-domain.vercel.app"
npx supabase secrets set RATE_LIMIT_SALT="generate-a-long-random-secret-string"
```

Deploy the public submission function:

```bash
npx supabase functions deploy submit-testimonial --no-verify-jwt
```

---

## 11. Running Locally

```bash
npm run dev
```

The app will be available at `http://localhost:5173`:
- Public site: `http://localhost:5173/`
- Reusable review link: `http://localhost:5173/review`
- Public testimonials: `http://localhost:5173/testimonials`
- Admin login: `http://localhost:5173/admin/login`

---

## 12. Testing & Quality Checks

Run all static checks, unit/integration/security tests, and production build:

```bash
npm run typecheck
npm run lint
npm test
npm run build
```

---

## 13. Vercel Deployment

1. Push the repository to GitHub, GitLab, or Bitbucket.
2. Import the repository in [Vercel](https://vercel.com/).
3. Framework preset: **Vite** (`npm run build`, output directory `dist`).
4. Add environment variables in Vercel Project Settings:
   - `VITE_SUPABASE_URL`
   - `VITE_SUPABASE_PUBLISHABLE_KEY`
   - `VITE_BRAND_NAME` (optional)
5. Deploy. [`vercel.json`](vercel.json) automatically configures SPA route rewrites and security headers (`X-Content-Type-Options`, `X-Frame-Options`, `Referrer-Policy`).
6. Ensure your deployed Vercel URL is included in your Supabase Edge Function `ALLOWED_ORIGINS` secret.
