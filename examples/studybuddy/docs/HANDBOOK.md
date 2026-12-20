# StudyBuddy handbook

StudyBuddy lets students at one university book a library group study pod in under a minute and, if they want company, open that booking to other students on the same course. It is for students who waste evenings hunting for a free pod and revise alone when course mates are a few metres away. v1 covers sign-in with a university email, a day-by-day pod grid, booking and cancelling with hard limits so nobody hoards pods, open sessions that course mates can join, and account deletion. It does not include chat, recurring bookings, an admin dashboard or more than one university.

## Start here
1. [product/PRD.md](product/PRD.md): what we are building, and what we are not.
2. [architecture/ARCHITECTURE.md](architecture/ARCHITECTURE.md): how the pieces fit, and why.
3. [../AGENTS.md](../AGENTS.md): the working rules for people and AI agents.
4. [roadmap/ROADMAP.md](roadmap/ROADMAP.md): what to work on next.

## Phase status
| # | Phase | Document | Status | Updated | Notes |
|---|---|---|---|---|---|
| 1 | Brief | [product/PRD.md](product/PRD.md) | Approved | 2026-12-20 | 8 Must stories; 6 pods and 4 courses |
| 2 | Design | [design/DESIGN.md](design/DESIGN.md) | Approved | 2026-12-20 | 2 key flows, 9 screens, 6 tables, 15 actions |
| 3 | Stack | [architecture/ARCHITECTURE.md](architecture/ARCHITECTURE.md), [architecture/adr/](architecture/adr/) | Approved | 2026-12-20 | Next.js, Supabase, Vercel; ADRs 0001 to 0003 |
| 4 | Security | [security/THREAT-MODEL.md](security/THREAT-MODEL.md) | Approved | 2026-12-20 | 10 threats; RLS for the key tables |
| 5 | Infra | [infra/INFRA.md](infra/INFRA.md) | Approved | 2026-12-20 | About 26 dollars a month during the pilot |
| 6 | Scaffold | Repo files, [../AGENTS.md](../AGENTS.md), [../CLAUDE.md](../CLAUDE.md) | Approved | 2026-12-20 | Lint, typecheck, Vitest, CI and vibepatrol |
| 7 | Plan | [roadmap/ROADMAP.md](roadmap/ROADMAP.md) | Approved | 2026-12-20 | 15 tasks across M0 and M1; issues not created |

Status words: Not started, Draft (written, waiting for review), Approved, Skipped (reason in Notes).

## Session settings
| Setting | Value |
|---|---|
| Depth | Full |
| Mode | Express |
| Explain level | Beginner |
| Started | 2026-12-20 |
| Last session | 2026-12-20 |

## Key decisions
| ADR | Decision | Status | Date |
|---|---|---|---|
| [0001](architecture/adr/0001-record-architecture-decisions.md) | Record architecture decisions | Accepted | 2026-12-20 |
| [0002](architecture/adr/0002-nextjs-supabase-vercel.md) | Build on Next.js, Supabase and Vercel | Accepted | 2026-12-20 |
| [0003](architecture/adr/0003-prevent-double-booking-with-exclusion-constraint.md) | Prevent double bookings with an exclusion constraint | Accepted | 2026-12-20 |

## Assumptions to check
Express mode assumed these. Confirm or correct each.
- [ ] One university with student emails ending `@student.example.ac.uk` (placeholder). (PRD)
- [ ] The library gives StudyBuddy control of six pods and stops other ways of reserving them. (PRD)
- [ ] Pods open 08:00 to 22:00 daily with the booking limits in the PRD. (PRD)
- [ ] The four pilot courses are CS102, CS201, EC101 and MA110 (placeholders). (PRD)
- [ ] Pods 1 to 4 hold 4 people, Pods 5 and 6 hold 6. (Design)
- [ ] Vercel Hobby is acceptable for a free student pilot; Pro if a university or society runs it. (Architecture)
- [ ] Self-declared course enrolment is acceptable for the pilot. (Threat model)
- [ ] A free Resend plan is enough with staggered invites. (Infra)
- [ ] 12 hours a week holds through January and February. (Roadmap)

## Open questions
| Question | Owner | Decide by | Source |
|---|---|---|---|
| Who handles reports during the pilot? | Project owner with the library contact | End of M1 | PRD |
| Does the university require a data protection review? | Project owner | Before M3 launch | PRD |
| Do library staff get an admin role later? | Project owner | After the pilot | Architecture |

## How to resume
Open this folder in your coding agent and run groundwork again. It reads this file and continues at the first phase that is not Approved or Skipped.

To start building, paste:

```text
Read AGENTS.md, then do task M0.1 from docs/roadmap/ROADMAP.md.
```

## Change log
| Date | Change |
|---|---|
| 2026-12-20 | Handbook created; all seven phases written and approved. |
