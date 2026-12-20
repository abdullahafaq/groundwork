# StudyBuddy: architecture

Status: Approved · Owner: project owner · Updated: 2026-12-20 · Based on: PRD, design

## 1. Summary
StudyBuddy is one Next.js app on Vercel talking to one Supabase project (Postgres plus Auth). There is no separate backend: pages read data in server components and change it in server actions, always as the signed-in student, so Postgres Row Level Security (rules inside the database about which rows each user may see or change) protects every query. The booking rules, including "no double bookings", live in the database, not only in app code. Sign-in emails go out through Resend. The app and the database both run in London.

Project type: web app (full stack).

## 2. System diagram
```mermaid
flowchart LR
    subgraph Browser["Student's browser (untrusted)"]
        UI["StudyBuddy pages"]
    end
    subgraph Vercel["Vercel, London"]
        Proxy["proxy.ts: refreshes the session"]
        RSC["Server components: reads"]
        SA["Server actions: writes, Zod validation"]
    end
    subgraph Supabase["Supabase, London"]
        Auth["Auth: magic links"]
        PG[("Postgres: tables, RLS, triggers, overlap rule")]
    end
    Resend["Resend: sign-in emails"]
    UI -->|HTTPS| Proxy
    Proxy --> RSC
    UI -->|form posts| SA
    RSC -->|"student's token, RLS applies"| PG
    SA -->|"student's token, RLS applies"| PG
    SA -->|sign-in link request| Auth
    Auth -->|SMTP| Resend
```

## 3. Components
| Component | Responsibility | Built with | Runs on |
|---|---|---|---|
| Pages | The nine screens in the design, mostly rendered on the server | Next.js App Router, React, Tailwind | Vercel |
| Server actions | Every write: validate with Zod, call Postgres as the student, map errors to messages | Next.js, Zod, `@supabase/ssr` | Vercel |
| Route handlers | `GET /auth/confirm` and `GET /api/health` | Next.js | Vercel |
| Session proxy | Refresh the session cookie, send signed-out visitors to sign in and new students to onboarding | `src/proxy.ts` | Vercel |
| Database | Tables, constraints, RLS, rule triggers, the busy-slots and open-sessions functions | Supabase Postgres | Supabase |
| Admin client | Delete an auth user. The only code that uses the service role key | `src/server/supabase/admin.ts` | Vercel |

## 4. Stack
| Layer | Choice | Why (for this project) | Instead of | ADR |
|---|---|---|---|---|
| Language | TypeScript (strict) | The owner knows JavaScript; types catch the mistakes beginners and AI assistants make most | Plain JavaScript | 0002 |
| Framework | Next.js (App Router) | Pages and server code in one project, so no separate API to build and secure | Vite plus an Express API | 0002 |
| Database | Supabase Postgres | Bookings are relational and need a real overlap rule, which Postgres has built in | Firebase, MongoDB | 0002, 0003 |
| Auth | Supabase Auth, magic links | No passwords to store; ties into RLS through `auth.uid()` | Auth.js, Clerk | 0002 |
| Hosting | Vercel | Deploys from GitHub, preview per pull request, London region | Netlify, Render | 0002 |
| Styling | Tailwind CSS | Fast, consistent mobile-first UI | CSS modules | 0002 |
| Validation | Zod | One schema validates input on the server and gives types | Hand-written checks | 0002 |
| Tests | Vitest; pgTAP via `supabase test db`; Playwright from M2 | The riskiest logic is SQL, so it gets SQL tests | Jest; no database tests | 0002 |
| Lint and format | ESLint and Prettier | Generator defaults | Biome | 0002 |
| Email | Resend as Supabase's custom SMTP | The built-in email is for testing only | Postmark | 0002 |
| Error tracking | Sentry | Free developer tier, one wizard for Next.js | Reading logs by hand | 0002 |

Versions are pinned by `package-lock.json`.

## 5. Key flow: create a booking
```mermaid
sequenceDiagram
    actor S as Student
    participant A as createBooking action
    participant DB as Postgres
    S->>A: pod, start, 120 minutes, open to CS201
    A->>A: Zod validates input
    A->>DB: insert booking, as the student (RLS on)
    DB->>DB: RLS: host is the student, enrolled on CS201
    DB->>DB: Trigger: pod active, within 7 days, 08:00 to 22:00, under 2 upcoming
    DB->>DB: Overlap rule: no confirmed booking overlaps
    alt All rules pass
        DB-->>A: new booking
        A-->>S: ok, refresh the grid
    else A rule fails
        DB-->>A: error code
        A-->>S: plain message
    end
```
There is no "check if the slot is free, then insert" step in app code: another request can sneak in between the two. The database does both at once (ADR 0003).

## 6. Data and auth
- **Database:** Supabase Postgres, one project per environment, region London. Schema in the design. Times are `timestamptz`, shown in `Europe/London`.
- **Schema changes:** SQL files in `supabase/migrations/`, tested with `supabase db reset` and `supabase test db`, applied by GitHub Actions, never by hand. Migrations stay compatible with the code that is live (add first, remove later).
- **Files:** none in v1. **Caching:** none in v1.
- **Auth:** magic link to a university email. A trigger refuses other domains. Sessions are HTTP-only cookies. Authorisation is RLS on every table plus column grants. The service role key is used in exactly one place, deleting an account. Full plan in the threat model.

## 7. External services
| Service | Used for | Cost while small | If it is down |
|---|---|---|---|
| Vercel | Hosting, previews | Free Hobby plan (non-commercial) | Site is down. See the runbook |
| Supabase | Postgres, Auth | Free; Pro for the pilot | Site loads without data; nobody can sign in |
| Resend | Sign-in emails | Free tier covers the pilot | New sign-ins fail with a clear message |
| Sentry, UptimeRobot | Errors, uptime | Free | Students notice nothing; we lose alerts |

## 8. Repo layout
```text
src/app/        routes, one folder per screen in the design
src/components/ UI only, no data access
src/lib/        browser-safe code: validation, errors, time
src/server/     server-only code: supabase clients, actions, queries
supabase/       migrations, seed.sql, pgTAP tests
docs/           planning documents
```

## 9. Limits
| Scale | What happens | What we would do |
|---|---|---|
| Up to 100 users | Inside every free tier except backups | Nothing. Move production to Supabase Pro before the pilot |
| Up to 10,000 | More pods and courses; Vercel Hobby no longer fits | Vercel Pro, an admin role for library staff (new ADR), paginate sessions |
First thing to break: the free Supabase plan has no restorable backups.

## 10. Decisions
| ADR | Title | Status |
|---|---|---|
| 0001 | Record architecture decisions | Accepted |
| 0002 | Build on Next.js, Supabase and Vercel | Accepted |
| 0003 | Prevent double bookings with a Postgres exclusion constraint | Accepted |

## 11. Assumptions to check
- [ ] Vercel Hobby is acceptable for a free student pilot. If the university or a society runs it, that is commercial use and needs Pro.
- [ ] Supabase `eu-west-2` and Vercel `lhr1` (both London) are available on the chosen plans.

## 12. Open questions
| Question | Owner | Decide by |
|---|---|---|
| Do library staff get an admin role or keep asking the developer? | Project owner with the library contact | After the pilot |
