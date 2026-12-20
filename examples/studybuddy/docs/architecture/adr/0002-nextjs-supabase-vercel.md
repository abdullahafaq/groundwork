# 2. Build on Next.js, Supabase and Vercel

| Field     | Value              |
|-----------|--------------------|
| Date      | 2026-12-20         |
| Status    | Accepted           |
| Deciders  | Project owner      |

## Context

StudyBuddy is a mobile-first web app where students sign in, book pods and join sessions ([PRD](../../product/PRD.md)). The
constraints that shape the stack:

- **One developer, about 12 hours a week,** comfortable with JavaScript and basic React, new to TypeScript, SQL and deployment.
- **£0 a month while building,** up to about £30 a month during the pilot.
- **Relational data with a hard rule:** pods, students, courses and time ranges, where two confirmed bookings of one pod must
  never overlap.
- **Personal data of UK students,** so data should stay in the UK or EU, and access rules must be strict.
- **AI coding assistants do much of the typing,** so the stack should be one they know well and one where mistakes are caught
  early (types, database rules, tests).

## Options considered

| Option | Upside | Downside |
|---|---|---|
| **Next.js + Supabase + Vercel** (the groundwork default for web apps) | One codebase for pages and server logic; real Postgres with RLS and built-in auth; preview deploy per pull request; London regions; all free to start | Two vendors to learn; Next.js server/client split takes some getting used to; RLS needs care to write correctly |
| Vite + React, Express API, Postgres on Render | Very explicit; each piece is simple | Three things to deploy and secure; a whole API layer to write by hand; auth to integrate ourselves |
| Next.js + Firebase (Firestore, Firebase Auth) | Generous free tier; realtime built in | Firestore is a document store: no joins, and no database-level way to forbid overlapping time ranges, so double bookings need transactions in app code; security rules are a separate language |
| A no-code builder (Bubble, Glide) | Fastest first demo | Hard to enforce the booking rules, export data, or grow past the pilot; little to learn from for the owner |

## Decision

We build StudyBuddy with:

- **Next.js (App Router) and TypeScript in strict mode** for pages and all server logic (server components for reads, server
  actions for writes). No separate API server.
- **Supabase** for Postgres and Auth (magic links), region `eu-west-2` (London). One project per environment.
- **Row Level Security on every table,** plus column-level grants, as the authorisation layer. App code talks to the database
  as the signed-in student. The service role key is used only to delete accounts.
- **Vercel** for hosting, function region `lhr1` (London), with a preview deploy for every pull request.
- **Tailwind CSS** for styling, **Zod** for input validation, **Vitest** for unit tests and **pgTAP** (through `supabase test db`)
  for database tests. **Playwright** end-to-end tests arrive in M2.
- **Resend** as the SMTP provider for Supabase Auth emails, and **Sentry** for error tracking.
- Each tool at its current stable version when the project is scaffolded (Node.js: current LTS), pinned by the lockfile.

## Consequences

- One repository, one deploy target, one database. Fewer moving parts than any alternative considered.
- Because the publishable (anon) key is public by design, anyone can call the Supabase API directly. RLS is therefore not
  optional: every table gets RLS and policies in the same migration that creates it, with pgTAP tests. `AGENTS.md` makes this a
  hard rule, and vibepatrol rule `VP005` checks it in CI.
- The owner has to learn some SQL. That is a deliberate trade: the most important rules (no overlaps, booking limits, who sees
  what) are expressed once, in the database, instead of being scattered through app code.
- Vendor lock-in is moderate. Supabase is standard Postgres, so the schema and data move with `pg_dump`; Supabase Auth and
  RLS policies using `auth.uid()` would need rework on another host.
- Supabase's free plan pauses a project after a week without activity and has no downloadable backups, so production moves to
  the Pro plan before real students arrive ([INFRA.md](../../infra/INFRA.md)).
- Revisit if the pilot grows beyond one university or the monthly cost passes the PRD budget.
