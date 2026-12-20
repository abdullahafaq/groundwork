# Example: StudyBuddy

This folder is a complete worked example of what `/groundwork` leaves behind for one idea. Every planning document is here,
filled in for a realistic project, so you can see exactly what you get before you run it on your own.

I picked StudyBuddy because it looks simple and is not. "Book a room" hides a race condition, a fairness problem, a privacy
question and a surprise email bill, which is exactly the kind of thing a senior engineer spots on day zero and a beginner
discovers in week five.

## The idea

> StudyBuddy: uni students book a study room slot and find people from the same course to study with.

That one sentence was the answer to groundwork's opening question. Everything in this folder grew from it.

## How it was produced

| Setting | Value | What it means |
|---|---|---|
| Command | `/groundwork` | The orchestrator, which runs all seven phases in order |
| Mode | Express | Makes sensible assumptions instead of asking about everything, and lists each one under "Assumptions to check" |
| Explain level | Beginner | Jargon is explained the first time it appears, and documents carry short "Why pros do this" notes |
| Date | 2026-12-20 | The date written into every document |

In Express mode groundwork still asks the questions it cannot sensibly guess. For this run that meant:

1. **Opening question:** what are you building and who is it for? (the sentence above)
2. **Explain level:** Beginner.
3. **Mode:** Express.
4. **Which university and which rooms?** One university, six library group pods agreed with the library. (The email domain
   `@student.example.ac.uk` and the course codes are placeholders.)
5. **Licence for the code?** MIT.
6. **OK to run the Next.js generator and install packages?** Yes.
7. **Create GitHub issues for the roadmap now?** Not yet.

Everything else was assumed and written down. The [handbook](docs/HANDBOOK.md#assumptions-to-check) collects all 23
assumptions in one checklist so you can confirm or correct them in a few minutes.

> [!NOTE]
> This is a reference example kept in the repository. A real run follows the same structure, file paths and level of detail,
> but the wording changes from run to run and, of course, from idea to idea.

## What is in here

```text
examples/studybuddy/
├── README.md                     this file
├── AGENTS.md                     rules every AI coding agent follows in the StudyBuddy repo
├── CLAUDE.md                     one line that points Claude Code at AGENTS.md
└── docs/
    ├── HANDBOOK.md               front door: phase status, decisions, assumptions, next step
    ├── product/PRD.md            phase 1: problem, personas, user stories, scope, metrics, risks
    ├── design/DESIGN.md          phase 2: flows, screens, data model, actions, error codes, edge cases
    ├── architecture/
    │   ├── ARCHITECTURE.md       phase 3: system diagram, stack with reasons, key flow, scaling limits
    │   └── adr/
    │       ├── 0001-record-architecture-decisions.md
    │       ├── 0002-nextjs-supabase-vercel.md
    │       └── 0003-prevent-double-booking-with-exclusion-constraint.md
    ├── security/THREAT-MODEL.md  phase 4: STRIDE threats, RLS policies in SQL, secrets, abuse cases, baseline
    ├── infra/INFRA.md            phase 5: environments, CI/CD, backups, costs, spend caps, runbook
    └── roadmap/ROADMAP.md        phase 7: milestones M0 to M3 and 15 tasks with acceptance criteria
```

Phase 6 (scaffold) is the one that writes code and config into the project. Its output is mostly left out of this example; see
[What was left out](#what-was-left-out).

## How to read it

You do not need to read it all. If you have ten minutes, open these in order:

1. **[HANDBOOK.md](docs/HANDBOOK.md):** the one page that says where everything is and what state it is in. This is also what
   `/groundwork` reads to resume a project later.
2. **[PRD.md](docs/product/PRD.md), sections 6 and 7:** user stories with Must, Should, Could and Won't, and an explicit
   "Not in v1" list. Notice how much is deliberately left out.
3. **[ADR 0003](docs/architecture/adr/0003-prevent-double-booking-with-exclusion-constraint.md):** why "check if the slot is
   free, then book it" is a bug, and the one database rule that makes double bookings impossible.
4. **[THREAT-MODEL.md](docs/security/THREAT-MODEL.md), section 7:** real Row Level Security policies, grants and triggers,
   table by table, plus the tests that prove them. This is the part most AI-built apps get wrong.
5. **[INFRA.md](docs/infra/INFRA.md), sections 8 and 11:** what it costs at 0, 100 and 10,000 users (including the free email
   limit that would break launch day), and the runbook for when things go wrong.
6. **[ROADMAP.md](docs/roadmap/ROADMAP.md), task M0.1:** the first task, small enough to finish in an evening, with checkboxes
   a stranger could verify.
7. **[AGENTS.md](AGENTS.md):** the rules that keep every future AI session on the plan.

Every document points at the others by id: stories (`US-04`), screens (`SC-05`), actions (`AC-08`), threats (`THR-10`),
baseline items (`SB-10`) and tasks (`M1.3`). That is how you check nothing fell through the gaps: every Must story has a screen,
every threat has a mitigation, and every mitigation has a task.

## What was left out

To keep this example small and focused on the planning, it does not include the files the scaffold phase generates in a real
project, apart from `AGENTS.md` and `CLAUDE.md`. In a real run you would also get:

- The Next.js app from the official generator, with TypeScript, Tailwind CSS and ESLint.
- `README.md` for StudyBuddy itself, `LICENSE` (MIT, as chosen), `.gitignore`, `.editorconfig` and `.env.example`.
- Prettier, Vitest and one passing example test, with `lint`, `typecheck`, `test` and `format` scripts.
- `.github/workflows/ci.yml` (install, lint, typecheck, test, build and the vibepatrol scan), a pull request template, bug and
  feature issue forms, `CONTRIBUTING.md` and `SECURITY.md`.

The roadmap then adds the rest step by step: Supabase config and migrations (M0.2 to M0.4), the deploy pipeline and
Dependabot (M0.6), and so on.

## What changes at Experienced level

The same documents, sections and ids, but shorter: no inline explanations of terms like RLS or JWT, and no "Why pros do this"
notes. Choose it when you already know why each document exists and just want them written.

## Try it on your own idea

Install groundwork as described in the [main README](../../README.md), open an empty folder (or an existing project without
docs) in Claude Code, and run:

```text
/groundwork
```

Answer the opening question in a sentence or two. Pick Guided mode if you want to approve each document as it is written,
or Express if you want something like this folder in one go.
