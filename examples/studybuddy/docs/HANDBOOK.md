# StudyBuddy handbook

StudyBuddy lets students at one university book a library group study pod in under a minute and, if they want company, open
that booking to other students on the same course. It is for students who waste evenings hunting for a free pod and revise alone
when course mates are a few metres away. v1 covers sign-in with a university email, a day-by-day pod grid, booking and cancelling
(with hard limits so nobody hoards pods), open sessions that course mates can join, and account deletion. It does not include
chat, recurring bookings, an admin dashboard or more than one university.

> **Why pros do this:** every healthy project has one page that tells a newcomer where everything is and what state it is in.
> Without it, knowledge lives in someone's head (or a chat history that disappears), and every new session starts from zero.

## Start here

If you are new to this project (human or AI agent), read in this order:

1. This handbook (you are here).
2. [product/PRD.md](product/PRD.md): what we are building and, just as important, what we are not building.
3. [architecture/ARCHITECTURE.md](architecture/ARCHITECTURE.md): how the pieces fit together and why we chose them.
4. [../AGENTS.md](../AGENTS.md): the working rules for anyone, or any agent, changing code in this repo.
5. [roadmap/ROADMAP.md](roadmap/ROADMAP.md): what to work on next.

## Phase status

| # | Phase    | Document                                   | Status      | Last updated | Notes |
|---|----------|--------------------------------------------|-------------|--------------|-------|
| 1 | Brief    | [product/PRD.md](product/PRD.md)           | Approved    | 2026-12-20   | 8 Must stories; pilot of 6 pods and 4 courses |
| 2 | Design   | [design/DESIGN.md](design/DESIGN.md)       | Approved    | 2026-12-20   | 5 flows, 9 screens, 6 tables, 15 actions |
| 3 | Stack    | [architecture/ARCHITECTURE.md](architecture/ARCHITECTURE.md) and [architecture/adr/](architecture/adr/) | Approved | 2026-12-20 | Next.js, Supabase, Vercel; ADRs 0001 to 0003 |
| 4 | Security | [security/THREAT-MODEL.md](security/THREAT-MODEL.md) | Approved | 2026-12-20 | 14 threats; full RLS in SQL; baseline mapped to tasks |
| 5 | Infra    | [infra/INFRA.md](infra/INFRA.md)           | Approved    | 2026-12-20   | Free until the pilot, then about $26 a month |
| 6 | Scaffold | Repo files, [../AGENTS.md](../AGENTS.md), [../CLAUDE.md](../CLAUDE.md) | Approved | 2026-12-20 | Next.js app with lint, typecheck, Vitest, CI and vibepatrol |
| 7 | Plan     | [roadmap/ROADMAP.md](roadmap/ROADMAP.md)   | Approved    | 2026-12-20   | 15 tasks across M0 and M1; issues not created yet |

**Status key:** Not started (nothing written yet) · Draft (written, waiting for your review) · Approved (you signed it off) ·
Skipped (you chose to skip it; the Notes column says why).

## Session settings

| Setting       | Value                   |
|---------------|-------------------------|
| Explain level | Beginner                |
| Mode          | Express                 |
| Started       | 2026-12-20              |
| Last session  | 2026-12-20              |
| Owner         | Project owner           |

## Key decisions

| ADR  | Decision                         | Status   | Date        |
|------|----------------------------------|----------|-------------|
| [0001](architecture/adr/0001-record-architecture-decisions.md) | Record architecture decisions | Accepted | 2026-12-20 |
| [0002](architecture/adr/0002-nextjs-supabase-vercel.md) | Build on Next.js, Supabase and Vercel | Accepted | 2026-12-20 |
| [0003](architecture/adr/0003-prevent-double-booking-with-exclusion-constraint.md) | Prevent double bookings with a Postgres exclusion constraint | Accepted | 2026-12-20 |

## Assumptions to check

Express mode assumed these instead of asking. Tick each one once you have confirmed it, or fix the document if it was wrong.

- [ ] Student emails all end in `@student.example.ac.uk` (placeholder: replace everywhere with the real domain). ([PRD](product/PRD.md#10-assumptions-to-check))
- [ ] The library gives StudyBuddy control of six pods and stops other ways of reserving them. ([PRD](product/PRD.md#10-assumptions-to-check))
- [ ] Pods open 08:00 to 22:00 every day, UK time. ([PRD](product/PRD.md#10-assumptions-to-check))
- [ ] Booking limits (30 minutes to 2 hours, 7 days ahead, 2 upcoming) suit the library. ([PRD](product/PRD.md#10-assumptions-to-check))
- [ ] The pilot courses are CS102, CS201, EC101 and MA110 (placeholders). ([PRD](product/PRD.md#10-assumptions-to-check))
- [ ] Students accept course mates seeing their display name. ([PRD](product/PRD.md#10-assumptions-to-check))
- [ ] Pods hold 4 or 6 people. ([Design](design/DESIGN.md#9-assumptions-to-check))
- [ ] Session notes are worth the moderation they need. ([Design](design/DESIGN.md#9-assumptions-to-check))
- [ ] Course pages show hosts' names only; members see each other once joined. ([Design](design/DESIGN.md#9-assumptions-to-check))
- [ ] Hosts cannot remove members in v1. ([Design](design/DESIGN.md#9-assumptions-to-check))
- [ ] Vercel Hobby is acceptable for a free, non-commercial pilot. ([Architecture](architecture/ARCHITECTURE.md#14-assumptions-to-check))
- [ ] London regions are available on the chosen plans. ([Architecture](architecture/ARCHITECTURE.md#14-assumptions-to-check))
- [ ] No native app is needed for the pilot. ([Architecture](architecture/ARCHITECTURE.md#14-assumptions-to-check))
- [ ] A `before insert` trigger on `auth.users` is allowed for the email check. ([Threat model](security/THREAT-MODEL.md#assumptions-to-check))
- [ ] Self-declared course enrolment is acceptable for the pilot. ([Threat model](security/THREAT-MODEL.md#assumptions-to-check))
- [ ] Showing a host's name, pod and time to course mates is acceptable when opted in. ([Threat model](security/THREAT-MODEL.md#assumptions-to-check))
- [ ] Bookings older than 12 months can be deleted. ([Threat model](security/THREAT-MODEL.md#assumptions-to-check))
- [ ] `studybuddy.example` is a placeholder domain. ([Infra](infra/INFRA.md#assumptions-to-check))
- [ ] The restore drill's Supabase CLI options work on the installed version. ([Infra](infra/INFRA.md#assumptions-to-check))
- [ ] Alerts go to a personal email with 2FA, not the university address. ([Infra](infra/INFRA.md#assumptions-to-check))
- [ ] 12 hours a week holds through January and February. ([Roadmap](roadmap/ROADMAP.md#assumptions-to-check))
- [ ] Two weeks is enough for M0. ([Roadmap](roadmap/ROADMAP.md#assumptions-to-check))
- [ ] The library confirms the rules before M1 ends. ([Roadmap](roadmap/ROADMAP.md#assumptions-to-check))

## Open questions

| Question         | Owner      | Decide by              | Source         |
|------------------|------------|------------------------|----------------|
| Who is the pilot admin who handles reports and may delete abusive accounts? | Project owner with library contact | End of M1 | [PRD](product/PRD.md#11-open-questions), [Threat model](security/THREAT-MODEL.md#open-questions) |
| Does the university's data protection office need to review the pilot? | Project owner | Before M3 | [PRD](product/PRD.md#11-open-questions), [Threat model](security/THREAT-MODEL.md#open-questions) |
| Can a host remove someone from their open session? | Project owner | M2 planning | [PRD](product/PRD.md#11-open-questions) |
| Keep cancelled bookings forever, or delete after 12 months? | Project owner | M3 | [Design](design/DESIGN.md#10-open-questions) |
| Are QR posters on pod doors worth building? | Project owner with library contact | M2 planning | [Design](design/DESIGN.md#10-open-questions) |
| Do library staff get an admin role later? | Project owner with library contact | After the pilot | [Architecture](architecture/ARCHITECTURE.md#15-open-questions) |

## How to resume

Open this folder in your coding agent and run `/groundwork`. It reads this handbook and picks up at the first phase that is
not Approved or Skipped. You can also run any phase on its own (for example the groundwork-security skill) to redo one document.

Every phase is Approved, so the next step is building. Start with this prompt:

```text
Read AGENTS.md and docs/HANDBOOK.md, then do task M0.1 from docs/roadmap/ROADMAP.md.
```

## Change log

| Date       | Change                                  |
|------------|-----------------------------------------|
| 2026-12-20 | All seven phases written in Express mode and approved. GitHub issues deferred. |
| 2026-12-20 | Handbook created.                       |
