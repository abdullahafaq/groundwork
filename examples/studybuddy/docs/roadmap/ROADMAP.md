# Roadmap: StudyBuddy

> **Status:** Approved · **Last updated:** 2026-12-20 · **Phase:** 7 of 7 (Plan)
> **Reads from:** [PRD](../product/PRD.md) · [Design](../design/DESIGN.md) · [Architecture](../architecture/ARCHITECTURE.md) · [Threat model](../security/THREAT-MODEL.md) · [Infra](../infra/INFRA.md)

## Where we are

**Current milestone:** M0 · **Next task:** M0.1 Deploy the skeleton with a health check and error tracking

The files from groundwork's scaffold phase are in place: the Next.js app runs locally, lint, typecheck and the example test pass,
and `ci.yml` runs them plus vibepatrol on every pull request. Nothing is deployed yet.

> **Why pros do this:** a big project is finished one small, testable step at a time. Small tasks with clear "done" criteria
> stop you (and your AI assistant) from wandering off, and make it obvious when something is actually finished.

## Milestones

| Milestone | Goal | Exit criteria (summary) | Target |
|---|---|---|---|
| **M0** Walking skeleton | A real student can sign in on the production site, with the database, access rules and pipeline in place | Production URL over HTTPS, CI green, RLS tested, sign-in by real email works | 4 to 17 January 2027 |
| **M1** MVP | Every Must story (US-01 to US-08) works in production | Book, cancel, open, join, delete account; all states and accessibility basics; 5-student hallway test | 18 January to 7 February 2027 |
| **M2** Fair use and reminders | No-shows stop wasting pods, and students can report abuse | Check-in and auto-release, reminders, reporting, end-to-end tests | 8 to 28 February 2027 |
| **M3** Pilot launch | Safe to put real students on it | Supabase Pro with backups restored once, privacy notice, library sign-off, staggered invites | 1 to 7 March 2027; pilot starts 8 March |

```mermaid
gantt
    title StudyBuddy plan
    dateFormat YYYY-MM-DD
    axisFormat %d %b
    section Build
    M0 Walking skeleton       :m0, 2027-01-04, 14d
    M1 MVP                    :m1, after m0, 21d
    section Pilot
    M2 Fair use and reminders :m2, after m1, 21d
    M3 Pilot launch           :m3, after m2, 7d
    Pilot starts              :milestone, launch, 2027-03-08, 0d
```

Dates assume about 12 hours a week. If a week is lost to coursework, slip the dates, not the exit criteria.

## M0: Walking skeleton

The thinnest version of StudyBuddy that goes all the way from a student's browser to the production database, with every safety
net in place before any feature exists.

**Exit criteria**

- [ ] The app is live at `https://studybuddy.example` and loads over HTTPS.
- [ ] CI runs install, lint, typecheck, test, build, the vibepatrol scan and the database tests on every pull request, and is green on `main`.
- [ ] Every pull request gets a preview deploy that uses the staging database.
- [ ] Merging to `main` migrates staging, then production, then deploys production, with no manual steps.
- [ ] Secrets are in Vercel and GitHub settings, not in the repo. `.env.example` is up to date.
- [ ] Every security baseline item tagged M0 is Done or N/A with a reason ([threat model, section 14](../security/THREAT-MODEL.md#14-security-baseline-checklist)).
- [ ] No account except the domain registrar has a payment card attached (the spend cap until M3, [INFRA.md section 9](../infra/INFRA.md#9-spend-caps-and-billing-alerts)).
- [ ] A real `@student.example.ac.uk` address receives a sign-in email on production, signs in, and sees "Signed in as New student".

### Tasks

#### M0.1 Deploy the skeleton with a health check and error tracking

- **Why:** proves code can travel from your laptop to production before there is anything to break.
- **Refs:** AC-15 · INFRA sections 3 and 7 · SB-19, SB-20, SB-30
- **Depends on:** none
- **Size:** M · **Labels:** `type:chore`, `area:infra`, `M0`
- **Acceptance criteria:**
  - [ ] A Vercel project is linked to the GitHub repository, and `vercel.json` sets the function region to `lhr1`.
  - [ ] `GET /api/health` returns `200` with `{ "status": "ok" }` on the production URL, and a Vitest test covers the handler.
  - [ ] `src/app/error.tsx` and `src/app/not-found.tsx` show friendly, generic pages; no stack trace reaches the browser in production.
  - [ ] `next.config` sets `Strict-Transport-Security`, `X-Content-Type-Options: nosniff`, `Referrer-Policy` and `Content-Security-Policy: frame-ancestors 'none'`, visible in the production response headers.
  - [ ] Sentry (EU region, default personal data off) receives a deliberate test error from production.
  - [ ] UptimeRobot checks `/api/health` every 5 minutes and emails the owner when it fails.
- **Issue:** not created yet

#### M0.2 Lock down accounts, create Supabase projects and wire environment variables

- **Why:** every later task needs a database, and the accounts that control production must be safe before they hold anything.
- **Refs:** INFRA sections 2 and 3 · threat model section 8 · SB-01, SB-02, SB-05, SB-11, SB-33
- **Depends on:** M0.1
- **Size:** M · **Labels:** `type:security`, `area:infra`, `M0`
- **Acceptance criteria:**
  - [ ] Two-factor authentication is on for GitHub, Vercel, Supabase, Sentry, UptimeRobot and the owner's email.
  - [ ] Supabase projects `studybuddy-staging` and `studybuddy-prod` exist in `eu-west-2` (London).
  - [ ] `supabase init` is committed (`supabase/config.toml`) and `supabase start` runs locally.
  - [ ] `.env.example` lists exactly `NEXT_PUBLIC_SUPABASE_URL`, `NEXT_PUBLIC_SUPABASE_ANON_KEY`, `SUPABASE_SERVICE_ROLE_KEY`, `APP_URL`, `NEXT_PUBLIC_SENTRY_DSN` and `SENTRY_AUTH_TOKEN`, each with a one-line comment and no values.
  - [ ] Vercel Production env vars hold production values; Preview env vars hold staging values; the service role key is marked Sensitive in both.
  - [ ] `npx --yes vibepatrol@latest` reports no findings locally.
- **Issue:** not created yet

#### M0.3 Schema migration and seed data

- **Why:** the data model is the foundation of every screen; RLS is switched on from the first moment so nothing is ever exposed.
- **Refs:** [DESIGN section 4](../design/DESIGN.md#4-data-model) · [ADR 0003](../architecture/adr/0003-prevent-double-booking-with-exclusion-constraint.md)
- **Depends on:** M0.2
- **Size:** M · **Labels:** `type:feature`, `area:db`, `M0`
- **Acceptance criteria:**
  - [ ] One migration creates the six tables, constraints (including `bookings_no_overlap`) and indexes from the design's schema sketch, and enables RLS on every table.
  - [ ] `supabase/seed.sql` inserts Pods 1 to 6 ("Main Library, Level 2"; capacity 4 for Pods 1 to 4, 6 for Pods 5 and 6) and the courses CS102, CS201, EC101 and MA110. No personal data.
  - [ ] `supabase db reset` runs with no errors.
  - [ ] pgTAP tests in `supabase/tests/` prove: overlapping confirmed bookings fail with `23P01`, back-to-back bookings succeed, and a cancelled slot can be booked again.
- **Issue:** not created yet

#### M0.4 Access rules migration with database tests

- **Why:** the public key means anyone can call the database directly; these rules are what make that safe.
- **Refs:** [Threat model section 7](../security/THREAT-MODEL.md#7-authorisation-rules-who-can-do-what) · THR-01, THR-03, THR-04, THR-05, THR-07, THR-10, THR-12 · SB-09, SB-10, SB-13
- **Depends on:** M0.3
- **Size:** M · **Labels:** `type:security`, `area:db`, `M0`
- **Acceptance criteria:**
  - [ ] One migration contains the grants, helper functions, policies, triggers and read functions from threat model sections 7.1 to 7.5.
  - [ ] Every test listed in threat model section 7.6 exists in `supabase/tests/` and passes with `supabase test db`.
  - [ ] A test fails if any table in `public` has RLS disabled.
  - [ ] Signing up with a non-student email fails with `AU001`; signing up with a student email creates a profile named "New student".
- **Issue:** not created yet

#### M0.5 Magic link sign-in, session proxy and sign out

- **Why:** every feature sits behind sign-in, and getting sessions right once avoids subtle bugs in every page later.
- **Refs:** US-01 · SC-02 · AC-01, AC-02, AC-03 · THR-02 · SB-07, SB-08
- **Depends on:** M0.4
- **Size:** M · **Labels:** `type:feature`, `area:auth`, `M0`
- **Acceptance criteria:**
  - [ ] `/login` validates the email with Zod; a non-student address shows "Use your @student.example.ac.uk email." without contacting Supabase.
  - [ ] Locally, the email appears in the Supabase mail viewer, and its link signs in through `/auth/confirm` using `verifyOtp` with the token hash, including when opened in a different browser.
  - [ ] An expired or reused link lands on `/login?error=link-expired` with "That link has expired. Send a new one."
  - [ ] `src/proxy.ts` refreshes the session; a signed-out visit to `/rooms` redirects to `/login`.
  - [ ] Signed in, `/rooms` shows "Signed in as <display name>" (the grid replaces this in M1.2), and **Sign out** ends the session.
  - [ ] Vitest covers the email schema (accepted, wrong domain, upper case, too long).
- **Issue:** not created yet

#### M0.6 CI database job, Dependabot and the production deploy pipeline

- **Why:** from here on, every change is checked automatically and reaches production the same safe way: migrations first, code second.
- **Refs:** [INFRA sections 4 and 5](../infra/INFRA.md#4-cicd-pipeline) · SB-04, SB-25, SB-26, SB-27, SB-28
- **Depends on:** M0.1, M0.4
- **Size:** M · **Labels:** `type:chore`, `area:ci`, `M0`
- **Acceptance criteria:**
  - [ ] `ci.yml` has a `db` job that installs the Supabase CLI, runs `supabase start` and `supabase test db`.
  - [ ] `deploy.yml` runs on push to `main`: migrate staging, then migrate production (secrets in a `production` GitHub environment), then build and deploy production with the Vercel CLI.
  - [ ] `vercel.json` sets `git.deploymentEnabled.main` to `false`, so only `deploy.yml` deploys production.
  - [ ] `.github/dependabot.yml` checks npm and GitHub Actions weekly.
  - [ ] `main` is protected: pull request required, `app` and `db` checks must pass.
  - [ ] GitHub secret scanning and push protection are on.
  - [ ] A test pull request that breaks one RLS test fails CI; fixing it turns CI green.
- **Issue:** not created yet

#### M0.7 Real email: domain, Resend and Supabase Auth settings

- **Why:** sign-in only works for real students once emails reliably reach university inboxes.
- **Refs:** US-01 · [INFRA section 10](../infra/INFRA.md#10-domains-dns-and-https) · THR-11 · SB-09, SB-21, SB-23
- **Depends on:** M0.5, M0.6
- **Size:** M · **Labels:** `type:chore`, `area:auth`, `M0`
- **Acceptance criteria:**
  - [ ] The domain is bought with auto-renew and 2FA, points to Vercel, serves HTTPS, and `www` redirects to the apex.
  - [ ] `mail.studybuddy.example` is verified in Resend (SPF, DKIM) and has a DMARC record with `p=none`.
  - [ ] Both Supabase projects use Resend as custom SMTP, the token-hash email template, and the URL settings from INFRA section 10.
  - [ ] Supabase Auth email rate limits are reviewed and the chosen values written into INFRA section 10.
  - [ ] Resend and the registrar have 2FA on.
  - [ ] **M0 exit test:** a real student address receives the email in its inbox (not junk) and signs in on production.
- **Issue:** not created yet

## M1: MVP

Everything a pilot student needs, nothing more.

**Exit criteria**

- [ ] Every Must story in the PRD (US-01 to US-08) works end to end in production.
- [ ] Every security baseline item is Done or N/A with a reason, except SB-31 (backups and restore drill), which is planned for M3 because no real student data exists before the pilot.
- [ ] Empty, loading and error states from the design exist for every MVP screen (SC-01 to SC-09).
- [ ] The accessibility checklist in [DESIGN section 7](../design/DESIGN.md#7-accessibility-basics) is ticked.
- [ ] In a hallway test with 5 students on staging, the median time from opening Rooms to a confirmed booking is under 60 seconds.
- [ ] The weekly metric queries from the PRD are saved in the Supabase SQL editor.

### Tasks

#### M1.1 Onboarding: display name and courses

- **Why:** course choices power everything social, and a display name is all other students ever see.
- **Refs:** US-02 · SC-03 · AC-04, AC-05, AC-06 · SB-14
- **Depends on:** M0.5
- **Size:** M · **Labels:** `type:feature`, `area:ui`, `M1`
- **Acceptance criteria:**
  - [ ] A signed-in student without `onboarded_at` is redirected to `/onboarding` from every signed-in page.
  - [ ] The form takes a display name (2 to 40 characters, trimmed) and at least one course; the onboarding copy suggests a first name or nickname.
  - [ ] Picking a ninth course shows "You can pick up to 8 courses." (`EN001`).
  - [ ] Finishing sets `onboarded_at` and lands on `/rooms`.
  - [ ] `src/lib/errors.ts` exists with Vitest tests, starting with the codes this task uses; later tasks add theirs.
- **Issue:** not created yet

#### M1.2 Rooms grid

- **Why:** seeing what is free is the first thing every student does.
- **Refs:** US-03 · SC-04 · AC-07 · DESIGN sections 6 and 7
- **Depends on:** M1.1
- **Size:** M · **Labels:** `type:feature`, `area:ui`, `M1`
- **Acceptance criteria:**
  - [ ] `/rooms?date=YYYY-MM-DD` shows every active pod from 08:00 to 22:00 in 30-minute slots, using `room_busy_slots`; dates before today or more than 7 days ahead redirect to today.
  - [ ] Busy slots say "Booked", the student's own say "Yours"; colour is never the only signal.
  - [ ] The grid is a table with headers, works with arrow keys, and scrolls sideways at 360 pixels wide with pod names pinned.
  - [ ] A skeleton of the same size shows while loading; a failed load shows "Could not load pods" with **Retry**.
  - [ ] `src/lib/time.ts` has Vitest tests for the clock-change days (28 March and 31 October 2027) showing 08:00 to 22:00 correctly.
- **Issue:** not created yet

#### M1.3 `createBooking` server action

- **Why:** the heart of the product; the database does the hard part, this action makes its answers friendly.
- **Refs:** US-04, US-06 · AC-08 · [ADR 0003](../architecture/adr/0003-prevent-double-booking-with-exclusion-constraint.md) · [DESIGN section 5.1](../design/DESIGN.md#51-error-codes-and-what-the-student-sees) · THR-04, THR-10
- **Depends on:** M0.4, M1.1
- **Size:** M · **Labels:** `type:feature`, `area:api`, `M1`
- **Acceptance criteria:**
  - [ ] Input is validated with the Zod schema from the threat model (section 9) before any database call.
  - [ ] The action inserts as the signed-in student and never sends `user_id`; it does not run its own "is it free?" query.
  - [ ] Every code in DESIGN section 5.1 relevant to bookings (`23P01`, `BK001` to `BK004`, `23514`, `42501`) maps to its message, with Vitest tests.
  - [ ] Unexpected errors are reported to Sentry with the error code and user id only, never the note.
  - [ ] Manual race test: two browsers book the same slot at once; exactly one succeeds, the other sees "Someone just booked that slot."
- **Issue:** not created yet

#### M1.4 Booking sheet

- **Why:** turns a free slot into a booking in three taps.
- **Refs:** US-04, US-06 · SC-05 · Flow 2
- **Depends on:** M1.2, M1.3
- **Size:** M · **Labels:** `type:feature`, `area:ui`, `M1`
- **Acceptance criteria:**
  - [ ] Tapping a free slot opens the sheet; lengths that would overlap another booking or pass 22:00 are disabled.
  - [ ] "Open to course mates" reveals a course picker (the student's courses only) and a note field with a 140-character counter; with no courses, it shows "Join a course to open sessions".
  - [ ] Opening a session shows: "Course mates will see your display name, the pod and the time."
  - [ ] **Book** disables while saving; success shows "Booked: Pod 3, Thu 18:00 to 20:00" with a link to My bookings; errors keep the inputs.
  - [ ] With "reduce motion" on, the sheet appears without sliding.
- **Issue:** not created yet

#### M1.5 My bookings and cancel

- **Why:** students free pods they will not use, which is half of fair access.
- **Refs:** US-05 · SC-06 · AC-09, AC-10 · Flow 4
- **Depends on:** M1.3
- **Size:** M · **Labels:** `type:feature`, `area:ui`, `M1`
- **Acceptance criteria:**
  - [ ] `/bookings` lists upcoming hosted and joined bookings together, soonest first, labelled "Hosting" or "Joined".
  - [ ] Cancelling asks once, naming the pod, time and number of members; afterwards the slot shows as free on the grid.
  - [ ] A booking cancelled by its host shows "Cancelled by host" to its members.
  - [ ] Empty state: "Nothing booked yet. Find a pod" linking to Rooms.
- **Issue:** not created yet

#### M1.6 Courses and open sessions: join and leave

- **Why:** the "find people to study with" half of StudyBuddy.
- **Refs:** US-07 · SC-07, SC-08 · AC-11, AC-12, AC-13 · Flow 3
- **Depends on:** M1.4
- **Size:** M · **Labels:** `type:feature`, `area:ui`, `M1`
- **Acceptance criteria:**
  - [ ] `/courses` lists the student's courses with the number of upcoming open sessions each.
  - [ ] `/courses/[code]` lists sessions from `open_sessions`: time, pod, host display name, note and seats left; an unknown code returns the not-found page.
  - [ ] **Join** and **Leave** work, and the joined session appears in My bookings.
  - [ ] `SS001` to `SS004` show their messages from DESIGN section 5.1; a student not enrolled sees "Join CS201 in Settings to see its sessions".
- **Issue:** not created yet

#### M1.7 Settings and account deletion

- **Why:** students control their own data, and deletion is a legal and ethical must, not a nice-to-have.
- **Refs:** US-02, US-08 · SC-09 · AC-14 · SB-11, SB-29
- **Depends on:** M1.1
- **Size:** M · **Labels:** `type:feature`, `area:ui`, `type:security`, `M1`
- **Acceptance criteria:**
  - [ ] The student can change their display name and courses, and sign out.
  - [ ] **Delete my account** explains what is deleted, requires typing `DELETE`, then deletes the auth user and signs out.
  - [ ] `src/server/supabase/admin.ts` starts with `import "server-only"`, reads `SUPABASE_SERVICE_ROLE_KEY`, and is imported only by the account action (checked by a search in review).
  - [ ] After deletion, SQL confirms no rows remain for that user id in any table.
  - [ ] vibepatrol reports no findings.
- **Issue:** not created yet

#### M1.8 States, accessibility pass and staging hallway test

- **Why:** the difference between "it works on my laptop" and "a stranger can use it".
- **Refs:** DESIGN sections 3 and 7 · PRD section 5
- **Depends on:** M1.2 to M1.7
- **Size:** M · **Labels:** `type:chore`, `area:ui`, `M1`
- **Acceptance criteria:**
  - [ ] Every screen in DESIGN section 3 has its empty, loading and error states.
  - [ ] The accessibility checklist in DESIGN section 7 is ticked, with contrast checked by a tool.
  - [ ] 5 students complete "book a pod" on staging; the median time is under 60 seconds; problems found are logged as issues.
  - [ ] US-01 to US-08 are demonstrated on production.
- **Issue:** not created yet

## M2: Fair use and reminders

- Check-in from the pod (a button within 15 minutes of the start) and automatic release of no-shows with a scheduled database job (US-09).
- Reminder email an hour before each booking, with a cancel link (US-10). Adds a server-side email key: update the threat model and INFRA first.
- **Report** on open sessions and a simple review list for the pilot admin (US-11); add `cancelled_at` to bookings.
- Playwright end-to-end tests for sign-in, book, join and cancel, run in CI against a preview deploy.
- A full Content Security Policy header.
- Maybe: pod feature filters (US-13), if pilot students ask for them.

## M3: Pilot launch

- Move production to Supabase Pro with the Spend Cap on; first daily backup confirmed; restore drill done and dated (SB-31).
- Maintenance mode switch (`MAINTENANCE_MODE`) from the restore runbook.
- Scheduled clean-up that deletes bookings 12 months after they end.
- Privacy notice published; answer from the university's data protection office recorded.
- Library signs off the booking rules; QR posters on pod doors if agreed.
- Launch plan: invite one course per day in launch week to stay inside the email limits.
- Pilot starts Monday 8 March 2027.

## Not doing (for now)

From the [PRD](../product/PRD.md#not-in-v1-non-goals): chat, recurring bookings, more universities or rooms, an admin dashboard,
timetable integration, native apps, verified enrolment, payments, ratings, public profiles and photos.

## Labels

| Label | Meaning |
|---|---|
| `type:feature` | New user-facing behaviour |
| `type:chore` | Setup, tooling, infra, no user-facing change |
| `type:security` | Implements a threat-model mitigation or baseline item |
| `type:bug` | Something that should work does not |
| `area:auth`, `area:db`, `area:api`, `area:ui`, `area:infra`, `area:ci` | Part of the app |
| `M0`, `M1`, `M2`, `M3` | Milestone (also set as the GitHub milestone) |

GitHub issues and milestones were not created during planning (you chose "later"). Run the groundwork-plan skill again and
accept the offer to create them with `gh` when you are ready.

## How to work a task

1. Pick the next unblocked task in the current milestone.
2. Create a branch: `git switch -c m0-1-deploy-skeleton`.
3. If you use an AI coding assistant, start with: *"Read AGENTS.md and docs/HANDBOOK.md, then do task M0.1 from docs/roadmap/ROADMAP.md. Stop when the acceptance criteria are met."*
4. Tick the acceptance criteria, open a pull request, let CI pass, check the preview, merge.
5. Tick the task here (or close the issue) and move on.

## Assumptions to check

- [ ] 12 hours a week is realistic through January and February, including coursework deadlines.
- [ ] Two weeks is enough for M0 for someone new to Supabase and GitHub Actions. If M0 takes three, push M1 rather than skipping M0 tasks.
- [ ] The library can confirm the booking rules before M1 ends, so M3 is not blocked on them.

## Review log

| Date | Change | By |
|---|---|---|
| 2026-12-20 | First version, approved. | Project owner |
