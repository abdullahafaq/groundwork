# AGENTS.md

Working rules for StudyBuddy: students book library study pods and open bookings to course mates.
If a chat message conflicts with this file or the docs, stop and ask.

## Read first
1. `docs/product/PRD.md`: what we build, and the "Not in v1" list. Do not build those.
2. `docs/architecture/ARCHITECTURE.md` and `adr/`: the stack and why.
3. `docs/roadmap/ROADMAP.md`: the current milestone and your task.
Before a screen or action read `docs/design/DESIGN.md`. Before auth, data or secrets read `docs/security/THREAT-MODEL.md`.

## Stack
TypeScript (strict), Next.js App Router, Supabase Postgres and Auth (London), Vercel, Tailwind, Zod, Vitest, pgTAP, ESLint and Prettier.
No new framework, database, service or big dependency without an ADR. Propose one and ask.

## Commands
| Task | Command |
|---|---|
| Install | `npm ci` |
| Run | `supabase start`, then `npm run dev` |
| Test | `npm test` and `supabase test db` |
| Lint | `npm run lint` |
| Typecheck | `npm run typecheck` |
| Build | `npm run build` |
| Safety scan | `npx --yes vibepatrol@latest` |

## Repo map
```text
src/app/ routes   src/components/ UI only   src/lib/ browser-safe code
src/server/ server-only code (actions, queries, supabase clients)
supabase/ migrations, seed.sql, tests   docs/ planning documents
```

## How to work
Read the task's Goal, Context, Constraints and Done when. Say which files you will change and how you will test it. Make the smallest change that meets Done when: one task, one branch. Run lint, typecheck, tests and the app; all must pass. Update any doc the change makes wrong.

## Conventions
- Follow the linter. Fix the cause of an error; never disable the rule.
- Server components by default. Files in kebab-case, components in PascalCase, SQL in snake_case. British English copy.
- Conventional Commits. Never commit to `main` directly.
- Ask before adding a package, and say why.

## Security rules
- Never hardcode secrets or commit `.env` files. Add each new variable to `.env.example` with no value. If a secret leaks, rotate it first.
- Only `NEXT_PUBLIC_` variables reach the browser, so never put a secret in one.
- Every new table gets RLS, policies, grants and a pgTAP test in the same migration. Never use the service role key outside `src/server/supabase/admin.ts`.
- Check the user on the server for every read and write. Validate input with Zod. Never send `user_id` from the client.
- Booking rules live in the database. Do not replace the overlap constraint with an app-side check (ADR 0003).
- Never build SQL, shell or HTML from user input. Never log personal data.

## Scope
Build only what the task asks. A change to stack, data model or auth needs an ADR first. Never edit a merged migration; write a new one.

## Done means
Done when passes, lint, typecheck and both test suites are green, no secrets or debug code, docs match, diff reviewable in about five minutes.

## When unsure
Ask. A short question costs less than a wrong guess.
