# StudyBuddy: architecture

| Field         | Value                                                                         |
|---------------|-------------------------------------------------------------------------------|
| Status        | Approved                                                                      |
| Owner         | Project owner                                                                 |
| Last updated  | 2026-12-20                                                                    |
| Based on      | [PRD](../product/PRD.md), [Design](../design/DESIGN.md)                       |

> **Why pros do this:** architecture written down is architecture you can argue with. When the next person (or the next AI
> session) wants to add a second database "because it's faster", this page and its ADRs explain why there is only one.

## 1. Summary

StudyBuddy is one Next.js app on Vercel talking to one Supabase project (Postgres plus Auth). There is no separate backend:
pages read data in server components and change it in server actions, always as the signed-in student, so Postgres Row Level
Security (RLS: rules inside the database that decide which rows each user may see or change) protects every query. The booking
rules, including "no double bookings", live in the database itself, not only in app code. Magic link emails go out through
Resend. Both the app and the database run in London, close to the students.

## 2. Project type and principles

- **Project type:** web app (full-stack), from the groundwork stack defaults.
- **Principles we follow:**
  - **Choose boring technology.** Every piece here has years of answers on the internet and is well known to AI coding assistants.
  - **One app, one database, one host.** No queue, cache, search service or second database until a measured problem needs one.
  - **Managed over self-hosted.** Supabase runs Postgres and Auth; Vercel runs the app. We patch and back up nothing ourselves.
  - **The database is the last line of defence.** Anything that must never happen (overlaps, someone else's data) is enforced by Postgres, so a bug in a page cannot break it.

## 3. System diagram

```mermaid
flowchart LR
    subgraph Browser["Student's browser"]
        UI["StudyBuddy pages (React)"]
    end
    subgraph Vercel["Vercel, region lhr1 (London)"]
        Proxy["proxy.ts: refreshes the session cookie"]
        RSC["Server components: reads"]
        SA["Server actions: writes, Zod validation"]
        Health["/api/health"]
    end
    subgraph Supabase["Supabase, region eu-west-2 (London)"]
        Auth["Supabase Auth: magic links"]
        PG[("Postgres: tables, RLS, triggers, overlap rule")]
    end
    Resend["Resend: sends sign-in emails"]
    Sentry["Sentry: error tracking"]
    Uptime["Uptime monitor"]

    UI -->|HTTPS| Proxy
    Proxy --> RSC
    UI -->|"form posts"| SA
    RSC -->|"student's JWT, RLS applies"| PG
    SA -->|"student's JWT, RLS applies"| PG
    SA -->|"sign-in link request"| Auth
    Auth -->|SMTP| Resend
    Auth --- PG
    RSC -.->|errors| Sentry
    SA -.->|errors| Sentry
    Uptime -.->|"every 5 minutes"| Health
```

A JWT (JSON Web Token) is the signed "who you are" token Supabase Auth gives a student at sign-in. It travels in an HTTP-only
cookie, and Postgres reads the student's id from it in every RLS rule via `auth.uid()`.

## 4. Components

| Component | Responsibility | Built with | Runs on |
|---|---|---|---|
| Pages and layouts | Render the screens in the design (SC-01 to SC-09), mostly on the server | Next.js App Router, React, Tailwind CSS | Vercel |
| Server actions | Every write (AC-01, AC-03 to AC-06, AC-08, AC-09, AC-12 to AC-14): validate with Zod, call Postgres as the student, map errors to messages | Next.js server actions, Zod, `@supabase/ssr` | Vercel functions |
| Route handlers | `GET /auth/confirm` (finish sign-in) and `GET /api/health` | Next.js route handlers | Vercel functions |
| Session proxy | Refresh the Supabase session cookie on each request; send signed-out visitors to `/login` and new students to `/onboarding` | `src/proxy.ts` (Next.js proxy, called middleware before Next.js 16) | Vercel |
| Database | Tables, constraints, RLS policies, rule triggers, `room_busy_slots` and `open_sessions` functions | Supabase Postgres | Supabase |
| Auth | Magic link sign-in, sessions, user records | Supabase Auth | Supabase |
| Admin client | Delete an auth user (AC-14). The only code that uses the service role key | `src/server/supabase/admin.ts` | Vercel functions |
| Email | Deliver sign-in emails from a verified domain | Resend, as Supabase Auth's custom SMTP server | Resend |

## 5. Stack

Versions are not written here on purpose: the scaffold used each tool's current stable release (Node.js: current LTS), and
`package-lock.json` pins them.

| Layer | Choice | Why (for this project) | Instead of | ADR |
|---|---|---|---|---|
| Language | TypeScript (strict) | The owner knows JavaScript; types catch the mistakes beginners and AI assistants make most, at no extra cost | Plain JavaScript | [0002](adr/0002-nextjs-supabase-vercel.md) |
| Framework | Next.js (App Router) | Pages and server code in one project, so there is no separate API to build and secure | Vite + React with a separate Express API | [0002](adr/0002-nextjs-supabase-vercel.md) |
| Database | Supabase Postgres | Bookings are relational (pods, people, courses, times) and need a real overlap rule, which Postgres has built in | Firebase Firestore, MongoDB | [0002](adr/0002-nextjs-supabase-vercel.md), [0003](adr/0003-prevent-double-booking-with-exclusion-constraint.md) |
| Auth | Supabase Auth, magic links | No passwords to store or reset; ties straight into RLS through `auth.uid()` | Auth.js, Clerk | [0002](adr/0002-nextjs-supabase-vercel.md) |
| Authorisation | Postgres RLS + column grants | The database refuses rows a student should not see, even if app code has a bug or someone calls Supabase directly | Checks in app code only | [0002](adr/0002-nextjs-supabase-vercel.md) |
| Hosting | Vercel | Push to GitHub and it deploys; a preview URL for every pull request; London region | Netlify, Render | [0002](adr/0002-nextjs-supabase-vercel.md) |
| Styling / UI | Tailwind CSS | Fast, consistent mobile-first UI without writing a design system | CSS modules, a component library | [0002](adr/0002-nextjs-supabase-vercel.md) |
| Validation | Zod | One schema per action validates the input on the server and gives TypeScript types | Hand-written checks | [0002](adr/0002-nextjs-supabase-vercel.md) |
| Testing | Vitest for unit tests; pgTAP (via `supabase test db`) for RLS and database rules; Playwright for end-to-end tests from M2 | The riskiest logic lives in SQL, so it gets SQL tests; Vitest is fast and needs little setup | Jest; no database tests | [0002](adr/0002-nextjs-supabase-vercel.md) |
| Lint / format | ESLint (Next.js config) + Prettier | Defaults from the Next.js generator; nothing to decide | Biome | [0002](adr/0002-nextjs-supabase-vercel.md) |
| CI | GitHub Actions | Lives next to the code, free allowance, runs the Supabase CLI for database tests | Vercel checks only | [0002](adr/0002-nextjs-supabase-vercel.md) |
| Email | Resend (custom SMTP for Supabase Auth) | Supabase's built-in email is for testing only; Resend has a free tier and simple domain setup | Postmark, SendGrid | [0002](adr/0002-nextjs-supabase-vercel.md) |
| Error tracking | Sentry | Free developer tier; one wizard sets up Next.js | Reading Vercel logs by hand | [0002](adr/0002-nextjs-supabase-vercel.md) |

## 6. Key flow, end to end

Creating a booking (Flow 2 in the design, action AC-08), including the race where two students want the same slot:

```mermaid
sequenceDiagram
    actor S as Student
    participant A as Server action createBooking
    participant DB as Postgres (Supabase)
    S->>A: roomId, startsAt, 120 minutes, open to CS201, note
    A->>A: Zod validates input, works out endsAt
    A->>DB: insert into bookings, as the student (RLS on)
    DB->>DB: RLS: host is the student, enrolled on CS201
    DB->>DB: Trigger: pod active, within 7 days, 08:00 to 22:00, under 2 upcoming
    DB->>DB: Overlap rule: no confirmed booking on this pod overlaps
    alt All rules pass
        DB-->>A: new booking row
        A-->>S: ok, refresh Rooms and My bookings
    else A rule fails
        DB-->>A: error code (23P01, BK001 to BK004, 42501)
        A-->>S: plain message from src/lib/errors.ts
    end
```

There is no "check if the slot is free, then insert" step in app code. That pattern has a gap between the check and the insert
where another request can sneak in. The database does both in one step ([ADR 0003](adr/0003-prevent-double-booking-with-exclusion-constraint.md)).

## 7. Data storage

- **Primary database:** Supabase Postgres, one project per environment (`studybuddy-staging`, `studybuddy-prod`), region
  `eu-west-2` (London). Schema in the [design](../design/DESIGN.md#4-data-model).
- **Schema changes:** SQL migration files in `supabase/migrations/`, created with `supabase migration new`, tested locally with
  `supabase db reset` and `supabase test db`, and applied to staging and production by GitHub Actions. Never by hand in the
  dashboard. Migrations must work with the code that is already live (add first, remove later), because for a minute during each
  deploy the old code runs against the new schema. See [INFRA.md](../infra/INFRA.md#5-database).
- **File storage:** none in v1.
- **Caching:** none in v1. Pages read fresh data; server actions call `revalidatePath` after writes. Add caching only when a
  measured page is slow.
- **Time:** stored as `timestamptz` (UTC). Converted to campus time (`Europe/London`) for display in `src/lib/time.ts`, and in
  SQL with `at time zone 'Europe/London'` for the opening-hours rule.

## 8. Authentication and authorisation (summary)

- Students sign in with a magic link sent to their university email. Supabase Auth creates the user; a database trigger refuses
  any email outside `@student.example.ac.uk`, and another creates their `profiles` row.
- The link goes to `/auth/confirm?token_hash=...`, which calls `supabase.auth.verifyOtp`. This works even when the link is
  opened on a different device from where it was requested.
- Sessions live in HTTP-only cookies managed by `@supabase/ssr`. `src/proxy.ts` refreshes them on each request.
- Authorisation is RLS on every table, plus column-level grants so students can only change the columns they are meant to (for
  example, only `status` on a booking, and only to `cancelled`). Full policies are in the
  [threat model](../security/THREAT-MODEL.md#7-authorisation-rules-who-can-do-what).
- The service role key (which bypasses RLS) is used in exactly one place: deleting an account.

## 9. External services

| Service | Used for | Free tier / cost (general) | If it is down or slow |
|---|---|---|---|
| Vercel | Hosting the app, preview deploys | Free Hobby plan for a non-commercial student project; paid plan per member later | Site is down. Runbook in [INFRA.md](../infra/INFRA.md#11-runbook). |
| Supabase | Postgres, Auth | Free plan (2 projects, pauses after a week of no activity); Pro plan for the pilot | Site loads but shows "Could not load pods"; nobody can sign in. |
| Resend | Sign-in emails | Free tier covers the pilot | Signed-in students are fine; new sign-ins fail. `/login` shows "We couldn't send the email. Try again in a few minutes." |
| Sentry | Error tracking | Free developer tier | No effect on students; we lose error reports. |
| Uptime monitor (UptimeRobot) | Pings `/api/health` | Free tier | No effect on students; we lose alerts. |

## 10. AI and LLM usage

None. StudyBuddy does not call a language model. If that changes, it needs an ADR and a threat model update first.

## 11. Repository layout

```text
studybuddy/
├── src/
│   ├── app/                     # routes: pages, layouts, route handlers (one folder per screen in DESIGN.md)
│   │   ├── page.tsx             # SC-01 landing
│   │   ├── login/               # SC-02
│   │   ├── auth/confirm/        # AC-02 route handler
│   │   ├── onboarding/          # SC-03
│   │   ├── rooms/               # SC-04 grid and SC-05 booking sheet
│   │   ├── bookings/            # SC-06
│   │   ├── courses/             # SC-07, and [code]/ for SC-08
│   │   ├── settings/            # SC-09
│   │   └── api/health/          # AC-15
│   ├── components/              # UI components; no data access in here
│   ├── lib/
│   │   ├── validation.ts        # Zod schemas shared by forms and server actions
│   │   ├── errors.ts            # Postgres error code to message (DESIGN.md section 5.1)
│   │   └── time.ts              # campus time helpers
│   ├── server/                  # server-only code; every file imports "server-only"
│   │   ├── supabase/server.ts   # per-request client using the student's cookies
│   │   ├── supabase/admin.ts    # service role client, used only by deleteAccount
│   │   ├── actions/             # server actions: auth, profile, courses, bookings, sessions, account
│   │   └── queries/             # read helpers used by server components
│   └── proxy.ts                 # session refresh and redirects
├── supabase/
│   ├── config.toml              # local Supabase settings
│   ├── migrations/              # SQL migrations, applied in order
│   ├── seed.sql                 # pilot pods and courses (no personal data)
│   └── tests/                   # pgTAP tests for RLS and booking rules
├── docs/                        # this documentation
├── .github/workflows/           # ci.yml, deploy.yml
├── AGENTS.md                    # rules for AI coding agents
└── CLAUDE.md                    # points Claude Code at AGENTS.md
```

## 12. Limits and how it scales

| Scale | What happens | What we would do |
|---|---|---|
| 0 to 100 users (pilot) | Comfortably inside every free tier except backups. Six pods means at most about 170 bookings a day. | Nothing. Ship. Move production to Supabase Pro before the pilot for daily backups ([INFRA.md](../infra/INFRA.md#6-backups-and-restore)). |
| 100 to 10,000 users (whole university) | More pods and courses; the grid query and open sessions list grow. Indexes in the schema cover both. Database grows by roughly 0.5 GB a year at 10,000 active students. Vercel Hobby no longer fits once the university is involved. | Move Vercel to Pro. Add pod and course management for library staff (an admin role in RLS, with an ADR). Paginate open sessions. |
| 10,000+ users (several universities) | Single-university assumptions break: email domain rule, campus time zone, course codes. | Add a `universities` table and scope every table to it in RLS (an ADR). This is a new product decision, not a scaling fix. |

## 13. Decisions

| ADR | Title | Status |
|---|---|---|
| [0001](adr/0001-record-architecture-decisions.md) | Record architecture decisions | Accepted |
| [0002](adr/0002-nextjs-supabase-vercel.md) | Build on Next.js, Supabase and Vercel | Accepted |
| [0003](adr/0003-prevent-double-booking-with-exclusion-constraint.md) | Prevent double bookings with a Postgres exclusion constraint | Accepted |

## 14. Assumptions to check

- [ ] Vercel's Hobby plan is acceptable for a free, non-commercial student pilot. If the university or a society funds or runs it, it counts as commercial use and needs the Pro plan.
- [ ] The Supabase region `eu-west-2` (London) and Vercel region `lhr1` (London) are available on the chosen plans.
- [ ] One Next.js app is enough; no separate mobile app is needed for the pilot (the PRD says so).

## 15. Open questions

| Question | Owner | Decide by |
|---|---|---|
| When library staff need to manage pods themselves, do they get an admin role in StudyBuddy or keep asking the developer? | Project owner with library contact | After the pilot |

## Change log

| Date | Change |
|---|---|
| 2026-12-20 | First version, approved. |
