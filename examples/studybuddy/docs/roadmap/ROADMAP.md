# Roadmap: StudyBuddy

Status: Approved · Updated: 2026-12-20 · Based on: PRD, design, architecture, threat model, infra

## Where we are
Milestone M0, next task M0.1.

## How to work a task
Each task below is one small loop you can review in about five minutes.
1. Start a fresh session. Say: "Read AGENTS.md, then do task M0.1 from docs/roadmap/ROADMAP.md."
2. Plan: the agent lists the files it will change. Read it before it edits.
3. Smallest change that meets Done when.
4. Run lint, typecheck, tests and the app yourself.
5. Review the diff, then commit.
Broken at step 4 or 5? Fix it or revert, then retry. Tick the task here.

## Milestones
| Milestone | Goal | Target |
|---|---|---|
| M0 Walking skeleton | A real student can sign in on the production site, with database, access rules and pipeline in place | 4 to 17 January 2027 |
| M1 MVP | Every Must story (US-01 to US-08) works in production | 18 January to 7 February |
| M2 Fair use and reminders | No-shows stop wasting pods; students can report abuse | 8 to 28 February |
| M3 Pilot launch | Safe to put real students on it | 1 to 7 March; pilot starts 8 March |

Targets are estimates, not promises.

## M0: Walking skeleton
Exit criteria:
- [ ] The app is live at `https://studybuddy.example` over HTTPS.
- [ ] CI runs install, lint, typecheck, test, build, the database tests and vibepatrol, and is green on `main`. Previews use the staging database.
- [ ] Merging to `main` migrates staging, then production, then deploys, with no manual steps.
- [ ] Secrets are in Vercel and GitHub settings. `.env.example` is current. Every M0 baseline item is Done or N/A, and no account except the registrar has a payment card.
- [ ] A real student address receives a sign-in email on production and signs in.

### M0.1 Deploy the skeleton with a health check and error tracking
- **Goal:** the skeleton is live on Vercel with a health route, friendly error pages, security headers and error tracking.
- **Context:** `docs/infra/INFRA.md` sections 3 and 6; the generated Next.js app.
- **Constraints:** no features, no database yet. Headers: Strict-Transport-Security, nosniff, Referrer-Policy, `frame-ancestors 'none'`.
- **Done when:**
  - [ ] `GET /api/health` returns `{ "status": "ok" }` on the production URL, with a Vitest test.
  - [ ] No stack trace reaches the browser in production, and the headers show in the response.
  - [ ] Sentry receives a deliberate test error, and UptimeRobot emails when `/api/health` fails.
- **Serves:** AC-15, SB-19, SB-20, SB-30 · **Depends on:** none · **Size:** M

### M0.2 Lock down accounts and create the Supabase projects
- **Goal:** two-factor is on everywhere and both Supabase projects exist, wired to Vercel.
- **Context:** `docs/security/THREAT-MODEL.md` section 7; `docs/infra/INFRA.md` section 2.
- **Constraints:** no real values in the repo. The service role key is marked Sensitive and preview never gets the production one.
- **Done when:**
  - [ ] Two-factor is on for GitHub, Vercel, Supabase, Sentry, UptimeRobot and the owner's email.
  - [ ] Projects `studybuddy-staging` and `studybuddy-prod` exist in London, and `supabase start` runs locally.
  - [ ] `.env.example` lists the six variables in the secrets plan with no values, and `npx --yes vibepatrol@0.2.4` is clean.
- **Serves:** SB-01, SB-02, SB-05, SB-11, SB-33 · **Depends on:** M0.1 · **Size:** M

### M0.3 Write the schema migration and seed data
- **Goal:** the first migration creates every table, the overlap rule and the sign-up triggers, with seed data for six pods and four courses.
- **Context:** `docs/design/DESIGN.md` section 4; ADR 0003.
- **Constraints:** RLS is switched on in this same migration. No personal data in the seed.
- **Done when:**
  - [ ] `supabase db reset` builds the schema and seed from scratch.
  - [ ] A test shows overlapping confirmed bookings on one pod are rejected and back-to-back ones are allowed.
- **Serves:** US-03, US-04, SB-10 · **Depends on:** M0.2 · **Size:** M

### M0.4 Write the access rules migration with database tests
- **Goal:** the second migration revokes everything, grants only what each table needs, and adds the RLS policies and booking-rule triggers.
- **Context:** `docs/security/THREAT-MODEL.md` sections 4 and 6.
- **Constraints:** policies exactly as the threat model describes. Never edit the first migration.
- **Done when:**
  - [ ] `supabase test db` proves each THR-01 to THR-04 abuse is refused: editing another student's booking, forging `user_id`, a 6-hour booking, a 30-day-ahead booking.
  - [ ] Every table has RLS enabled, and vibepatrol VP005 is clean.
- **Serves:** THR-01 to THR-04, SB-10, SB-13, SB-14 · **Depends on:** M0.3 · **Size:** M

### M0.5 Add magic link sign-in, the session proxy and sign out
- **Goal:** a student can request a link, sign in on any device and sign out.
- **Context:** `docs/design/DESIGN.md` flow 1 and actions AC-01 to AC-03; `@supabase/ssr` docs.
- **Constraints:** only student-domain addresses get an email. Cookies are HTTP-only and Secure.
- **Done when:**
  - [ ] A local sign-in works through the Supabase mail viewer, and a wrong domain shows the right message.
  - [ ] `npm test` passes with a test for the domain check.
- **Serves:** US-01, SB-07, SB-08 · **Depends on:** M0.4 · **Size:** M

### M0.6 Add the CI database job, Dependabot and the production deploy pipeline
- **Goal:** merging to `main` migrates staging, then production, then deploys.
- **Context:** `docs/infra/INFRA.md` section 4; the scaffolded `.github/workflows/ci.yml`.
- **Constraints:** secrets live in GitHub environments, production ones in a `production` environment. Branch protection on `main`.
- **Done when:**
  - [ ] A test pull request runs every CI job and shows a preview; merging deploys with no manual steps.
  - [ ] Dependabot is on, and `main` requires green checks.
- **Serves:** SB-25, SB-26, SB-27 · **Depends on:** M0.5 · **Size:** M

### M0.7 Set up real email: domain, Resend and Supabase Auth settings
- **Goal:** sign-in emails reach real student inboxes from the production site.
- **Context:** `docs/infra/INFRA.md` sections 3 and 9.
- **Constraints:** SPF, DKIM and DMARC set. No payment card on Resend.
- **Done when:**
  - [ ] A real student address receives the link on production and signs in.
  - [ ] The spend caps in INFRA section 8 are recorded as done.
- **Serves:** US-01, SB-09, SB-23 · **Depends on:** M0.6 · **Size:** S

## M1: MVP
Exit criteria:
- [ ] Every Must story (US-01 to US-08) works end to end in production.
- [ ] Every baseline item is Done or N/A, and a staging dump has been restored once (M1.8).
- [ ] Empty, loading and error states exist for every MVP screen, and a 5-student hallway test beats a median of 60 seconds.

### M1.1 Add onboarding: display name and courses
- **Goal:** a new student picks a display name and up to 8 courses before reaching the rooms page.
- **Context:** `docs/design/DESIGN.md` SC-03 and AC-04 to AC-06; `src/lib/validation.ts`.
- **Constraints:** validate on the server with Zod. Do not send `user_id` from the client.
- **Done when:**
  - [ ] Signing in as a new student lands on onboarding and blocks `/rooms` until both are set.
  - [ ] Tests cover the name length and the 8-course limit.
- **Serves:** US-02, SC-03 · **Depends on:** M0.7 · **Size:** M

### M1.2 Build the rooms grid
- **Goal:** a student sees free and booked slots per pod for any day in the next 7.
- **Context:** `docs/design/DESIGN.md` SC-04 and AC-07; the busy-slots function in the migrations.
- **Constraints:** busy times only, no names. Booked slots say "Booked" in text. No booking yet.
- **Done when:**
  - [ ] The grid renders 08:00 to 22:00 for each active pod, with loading and error states, and past dates redirect to today.
  - [ ] `npm test` and `npm run typecheck` pass.
- **Serves:** US-03, SC-04, AC-07 · **Depends on:** M1.1 · **Size:** M

### M1.3 Add the createBooking server action
- **Goal:** a student can create a booking and every rule failure comes back as a friendly message.
- **Context:** AC-08 in the design; ADR 0003; `src/lib/errors.ts`.
- **Constraints:** insert as the signed-in student, never send `user_id`, and run no "is it free?" query of your own.
- **Done when:**
  - [ ] Each error code in the design maps to its message, with Vitest tests.
  - [ ] In a manual race test, two browsers book the same slot and exactly one succeeds.
  - [ ] Sentry gets the error code and user id only, never the note.
- **Serves:** US-04, US-06, AC-08, THR-04, THR-10 · **Depends on:** M0.4, M1.1 · **Size:** M

### M1.4 Build the booking sheet
- **Goal:** tapping a free slot opens a sheet to choose length, open to course mates, course and note, then book.
- **Context:** SC-05 in the design; the `createBooking` action.
- **Constraints:** disable lengths that would clash or pass 22:00. Keep inputs when an error shows.
- **Done when:**
  - [ ] A booking takes three taps, and "Someone just booked that slot" refreshes the grid.
  - [ ] The sheet works with the keyboard and with reduced motion.
- **Serves:** US-04, US-06, SC-05 · **Depends on:** M1.2, M1.3 · **Size:** M

### M1.5 Add My bookings and cancel
- **Goal:** a student sees upcoming bookings and cancels one after a single confirmation.
- **Context:** SC-06, AC-09 and AC-10 in the design.
- **Constraints:** cancel only, never delete. A host cancel shows "Cancelled by host" to members.
- **Done when:**
  - [ ] Cancelling frees the slot on the grid immediately.
  - [ ] A pgTAP test shows another student cannot cancel it (THR-01).
- **Serves:** US-05, SC-06, THR-01 · **Depends on:** M1.3 · **Size:** S

### M1.6 Add courses and open sessions: join and leave
- **Goal:** a student sees open sessions for each of their courses and can join or leave one.
- **Context:** SC-07, SC-08 and AC-11 to AC-13 in the design.
- **Constraints:** only students enrolled on the course may see or join. A full session fails politely.
- **Done when:**
  - [ ] Join and leave work, and a non-enrolled student sees "Join CS201 in Settings".
  - [ ] Tests cover a full session and joining your own session.
- **Serves:** US-07, SC-07, SC-08, THR-02 · **Depends on:** M1.4 · **Size:** M

### M1.7 Add Settings and account deletion
- **Goal:** a student edits their name and courses, signs out, or deletes their account.
- **Context:** SC-09 and AC-14 in the design; `src/server/supabase/admin.ts`.
- **Constraints:** the service role client is imported only by the deletion action.
- **Done when:**
  - [ ] Typing DELETE removes the profile, enrolments, bookings and memberships, and signs the student out.
  - [ ] Importing the admin client anywhere else fails the build (`server-only`).
- **Serves:** US-08, SC-09, THR-05 · **Depends on:** M1.5 · **Size:** M

### M1.8 Finish states, run the accessibility pass and a staging hallway test
- **Goal:** every MVP screen has its empty, loading and error states, passes the accessibility basics, and a restore has been rehearsed on staging.
- **Context:** the Screens table and section 7 in the design; `docs/infra/INFRA.md` section 5.
- **Constraints:** no new features. Fix what the checklist finds.
- **Done when:**
  - [ ] Each screen shows its states, and keyboard, contrast and 200% zoom checks pass.
  - [ ] A staging dump is restored into a fresh project and the date recorded in INFRA.
  - [ ] Five students book a pod, median under 60 seconds.
- **Serves:** US-03 to US-08, SB-31 · **Depends on:** M1.6, M1.7 · **Size:** M

## M2: Fair use and reminders
- Check-in and automatic release of no-shows (US-09). Reminder emails (US-10). Reporting (US-11). Playwright end-to-end tests in CI.

## M3: Pilot launch
- Supabase Pro with the Spend Cap on and a production restore drill. A scheduled clean-up of bookings after 12 months.
- Privacy notice, the university's data protection answer, library sign-off, and one course invited per day in launch week.

## Not doing
Chat, recurring bookings, other universities or rooms, an admin dashboard, timetable integration, native apps, verified enrolment, payments, ratings, public profiles and photos.

## Assumptions to check
- [ ] 12 hours a week holds through January and February despite coursework deadlines.
- [ ] Two weeks is enough for M0. If it takes three, push M1 rather than skipping M0 tasks.
