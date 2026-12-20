# AGENTS.md

Rules for any AI coding agent (and any human) working in this repository. Read this file before every task.

## Read first

1. `docs/HANDBOOK.md`: project summary, the status of every planning document, and the key decisions.
2. `docs/product/PRD.md`: what we are building, and the "Not in v1" list. Do not build anything on that list.
3. `docs/architecture/ARCHITECTURE.md` and `docs/architecture/adr/`: the stack and why it was chosen.
4. `docs/roadmap/ROADMAP.md`: the current milestone and the next task.

For database or access work, also read `docs/design/DESIGN.md` (data model, error codes) and `docs/security/THREAT-MODEL.md`
(RLS policies, secrets, abuse cases).

## The project in one paragraph

StudyBuddy is a mobile-first web app where students at one university book library study pods (30 minutes to 2 hours, up to
7 days ahead, at most 2 upcoming) and open bookings to course mates, who can join. Sign-in is by magic link to a
`@student.example.ac.uk` email. Booking rules and access rules live in Postgres (constraints, triggers, Row Level Security), so
the app talks to the database as the signed-in student and lets the database say no.

## Stack

| Layer        | Choice                                                            |
|--------------|-------------------------------------------------------------------|
| Language     | TypeScript, strict mode                                           |
| Framework    | Next.js App Router: server components for reads, server actions for writes |
| Database     | Supabase Postgres (`eu-west-2`), migrations in `supabase/migrations/` |
| Auth         | Supabase Auth magic links via `@supabase/ssr` cookies             |
| Hosting      | Vercel (`lhr1`); production deploys only through `.github/workflows/deploy.yml` |
| Styling      | Tailwind CSS                                                      |
| Validation   | Zod, schemas in `src/lib/validation.ts`                           |
| Testing      | Vitest (app), pgTAP via `supabase test db` (database)             |
| Lint/format  | ESLint + Prettier                                                 |

## Commands

| Task                  | Command                                          |
|-----------------------|--------------------------------------------------|
| Install               | `npm ci`                                         |
| Start local Supabase  | `supabase start` (needs Docker)                  |
| Run locally           | `npm run dev` (http://localhost:3000)            |
| Test (app)            | `npm test`                                       |
| Test (database)       | `supabase test db`                               |
| Rebuild local DB      | `supabase db reset` (all migrations + `supabase/seed.sql`) |
| New migration         | `supabase migration new <short_name>`            |
| Lint                  | `npm run lint`                                   |
| Typecheck             | `npm run typecheck`                              |
| Format                | `npm run format`                                 |
| Build                 | `npm run build`                                  |
| Safety scan           | `npx --yes vibepatrol@latest --fail-on high`      |

Local sign-in emails do not leave your machine: open the mail viewer URL that `supabase status` prints.

## Repository map

```text
src/app/              routes: one folder per screen in docs/design/DESIGN.md (SC-01 to SC-09)
src/components/       UI components; no data access here
src/lib/              shared, browser-safe code: validation.ts, errors.ts, time.ts
src/server/           server-only code; every file imports "server-only"
  supabase/server.ts  per-request client as the signed-in student
  supabase/admin.ts   service role client: ONLY for deleteAccount
  actions/            server actions (writes)
  queries/            read helpers for server components
src/proxy.ts          refreshes the session; redirects signed-out and not-onboarded students
supabase/migrations/  SQL migrations, applied in order, never edited after merge
supabase/seed.sql     pilot pods and courses, no personal data
supabase/tests/       pgTAP tests for RLS and booking rules
docs/                 planning documents (start at docs/HANDBOOK.md)
```

## How to work on a task

1. Take the task you were given, or the next unblocked one in `docs/roadmap/ROADMAP.md`. Read its acceptance criteria and refs.
2. Before writing code, state a short plan: which files change and how you will test it.
3. Make the smallest change that meets the acceptance criteria. One task per branch and pull request.
4. Add or update tests for the behaviour you changed: Vitest for app code, pgTAP for anything in SQL.
5. Run lint, typecheck, `npm test`, `supabase test db` and the safety scan. All must pass.
6. If you changed behaviour, a decision or a command, update the matching doc in `docs/` in the same change.
7. Tick the task in the roadmap and summarise what changed and how it was tested.

## Conventions

- **Server first.** Components are server components unless they need interactivity; add `"use client"` only where needed.
- **Server actions** validate input with Zod first, then return `{ ok: true, data }` or `{ ok: false, error: { code, message } }`.
  Map database errors through `src/lib/errors.ts`; never show raw Postgres messages to students.
- **Time:** store `timestamptz` (UTC); display campus time (`Europe/London`) with helpers in `src/lib/time.ts`. Never use the
  device's time zone for display.
- **Naming:** files and folders in kebab-case; React components in PascalCase; SQL in snake_case; Zod schemas end in `Schema`.
- **UI copy:** British English, short, friendly; say what happened and what to do next (see DESIGN.md section 8).
- **Commits:** Conventional Commits (`feat: ...`, `fix: ...`, `docs: ...`, `chore: ...`), small and focused.
- **Branches:** named after the task, for example `m1-3-create-booking`. Never commit directly to `main`.
- **Dependencies:** prefer what is already installed. Ask before adding a package, and say why.
- **Errors:** handle them where they happen, show a clear message, report unexpected ones to Sentry with ids only.

## Security rules (non-negotiable)

- Never hardcode secrets (API keys, passwords, tokens, connection strings). Read them from environment variables on the server.
- Never commit `.env` or `.env.local`. If a secret is ever committed, treat it as leaked: rotate it first, then clean up
  (runbook in `docs/infra/INFRA.md`).
- Only variables prefixed `NEXT_PUBLIC_` reach the browser, so never put a secret in one.
- Never use `SUPABASE_SERVICE_ROLE_KEY` outside `src/server/supabase/admin.ts`, and never import that file anywhere except the
  account deletion action. It bypasses every access rule.
- Every new table gets, in the same migration: `enable row level security`, explicit policies, explicit grants (revoke first,
  then grant only the needed columns), and pgTAP tests in `supabase/tests/`.
- Never send `user_id` from the client. Columns that identify the student default to `auth.uid()` in the database.
- Business rules that must always hold (no overlaps, booking limits, capacity) go in the database, not only in TypeScript.
  Do not replace the overlap constraint with an app-side "is it free?" check (ADR 0003).
- Validate all input on the server with Zod before using it.
- Never build SQL, shell commands or HTML by concatenating user input. No `dangerouslySetInnerHTML`.
- Do not log personal data (emails, display names, notes, tokens). Log user ids and error codes instead.
- Do not weaken or skip a CI check, test, RLS policy or grant to make something pass. Stop and explain instead.

## Scope rules

- Build only what the current task asks for. Do not add features from the PRD's "Not in v1" list (chat, recurring bookings,
  admin dashboard, other universities, native apps).
- If a task cannot be done without changing an approved decision (stack, data model, auth, booking rules), stop and propose an ADR.
- Never edit a migration that has been merged. Write a new one. Migrations must stay backwards compatible (add first, remove later).
- If the docs and the code disagree, say so and ask which one is right. Do not silently pick one.
- Do not write placeholder or "TODO" implementations and call the task done.

## Definition of done

A task is done when all of these are true:

- [ ] It meets every acceptance criterion in the roadmap.
- [ ] Tests cover the new behaviour and all tests (app and database) pass.
- [ ] Lint and typecheck pass with no new warnings.
- [ ] No secrets, debug logging or commented-out code were added.
- [ ] Docs in `docs/` still match the code.
- [ ] The safety scan reports no new high-severity findings.
- [ ] The change is small enough to review in about 15 minutes.

## When unsure

Ask. A short question costs less than a wrong guess built into the codebase.
