# 0002. Build on Next.js, Supabase and Vercel

Date: 2026-12-20 · Status: Accepted · Deciders: project owner

## Context
StudyBuddy is a mobile-first web app where students sign in, book pods and join sessions. The constraints that shape the stack:
- One developer, about 12 hours a week, who knows JavaScript and basic React and is new to TypeScript, SQL and deployment.
- 0 a month while building, up to about 30 pounds a month during the pilot.
- Relational data with a hard rule: two confirmed bookings of one pod must never overlap.
- Personal data of UK students, so data stays in the UK and access rules are strict.
- AI assistants do much of the typing, so the stack should be one they know and one where mistakes are caught early.

## Options considered
| Option | Upside | Downside |
|---|---|---|
| Next.js, Supabase, Vercel (the groundwork default for web apps) | One codebase; real Postgres with RLS and auth; preview per pull request; London regions; free to start | Two vendors to learn; RLS needs care |
| Vite and React, an Express API, Postgres on Render | Each piece is simple | Three things to deploy and secure; auth to build |
| Next.js and Firebase | Generous free tier; realtime | No joins and no database rule against overlaps; security rules are a separate language |
| A no-code builder | Fastest demo | Hard to enforce the booking rules or export data |

## Decision
We will build on Next.js (App Router, strict TypeScript) with Supabase for Postgres and magic-link Auth in London, Row Level Security on every table plus column grants, and Vercel for hosting with a preview per pull request. Supporting tools: Tailwind, Zod, Vitest, pgTAP, Resend for sign-in email and Sentry for errors. Versions are the current stable ones, pinned by the lockfile. This is the fewest moving parts that meets the constraints.

## Consequences
- Good: one repo, one deploy target, one database.
- Bad or risky: the publishable key is public by design, so RLS is not optional. Every table gets RLS and tests in the migration that creates it, `AGENTS.md` makes that a hard rule, and vibepatrol rule VP005 checks it in CI.
- Bad or risky: the owner has to learn some SQL, a deliberate trade so the key rules live once, in the database.
- Follow-up: Supabase's free plan has no restorable backups, so production moves to Pro before real students arrive. Revisit if the pilot outgrows one university or the cost passes the PRD budget.
