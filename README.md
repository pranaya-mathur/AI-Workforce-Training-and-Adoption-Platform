# AetherAI — Role-Based AI Workforce Training & Adoption Platform

Enterprise SaaS platform for AI literacy training with role-specific learning paths, mandatory safety modules, interactive prompt labs, and manager adoption analytics.

## Tech Stack

- **Next.js 15+** (App Router, Server Components, Server Actions)
- **TypeScript** (strict mode)
- **Tailwind CSS** + **shadcn/ui** + **Lucide React**
- **Supabase** (Auth, PostgreSQL, Realtime-ready)
- **Recharts** for analytics dashboards
- **next-themes** for dark/light mode

## Quick Start (Demo Mode)

The app runs in **demo mode** by default — no Supabase setup required.

```bash
npm install
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) and click **Continue as Demo User**.

Demo user: **Alex Morgan** (Marketing Manager, Manager role — can access Reports).

## Production Setup (Supabase)

1. Create a [Supabase](https://supabase.com) project
2. Run the SQL schema from `supabase/schema.sql` in the SQL Editor
3. Enable Email/Password auth + Google/Microsoft OAuth in Auth settings
4. Copy `.env.example` to `.env.local` and fill in your keys:

```env
NEXT_PUBLIC_SUPABASE_URL=https://your-project.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=your-anon-key
NEXT_PUBLIC_DEMO_MODE=false
NEXT_PUBLIC_SITE_URL=http://localhost:3000
```

5. Configure OAuth redirect URL: `http://localhost:3000/auth/callback`

## Features

| Feature | Route | Description |
|---------|-------|-------------|
| Home Dashboard | `/` | Role path cards with progress |
| Learning Paths | `/paths` | All 5 role paths + module lists |
| Prompt Lab | `/lab` | Split-screen prompt evaluation |
| Scenarios | `/scenarios` | Real-world AI dilemma exercises |
| Quizzes | `/quizzes` | MCQ with instant feedback |
| Reports | `/reports` | Manager adoption dashboard (manager/admin only) |

## Project Structure

```
src/
├── actions/          # Server actions (auth, progress, lab, reports)
├── app/
│   ├── (app)/        # Authenticated app routes
│   ├── (auth)/       # Login & signup
│   ├── onboarding/   # Post-signup role selection
│   └── auth/callback # OAuth callback
├── components/       # UI components
├── lib/
│   ├── supabase/     # Supabase clients
│   ├── demo-data.ts  # Realistic demo content
│   └── types/        # TypeScript database types
└── middleware.ts     # Route protection
```

## License

Proprietary — Aether Corp © 2026
