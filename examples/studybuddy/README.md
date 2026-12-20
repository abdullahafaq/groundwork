# Example: StudyBuddy

> This is the **Full** depth showcase (every phase, a Postgres test suite, staging and production, error tracking).
> It is not what **Quick** produces: Quick writes a short PRD, the stack ADR, `AGENTS.md` and a roadmap.

A worked example of what groundwork leaves behind for one idea. Every planning document is here, filled in for a realistic project, so you can see exactly what you get before you run it on your own.

StudyBuddy looks simple and is not. "Book a room" hides a race condition, a fairness problem, a privacy question and a surprise email bill, which is what a senior engineer spots on day zero and a beginner finds in week five.

> StudyBuddy: uni students book a study room slot and find people from the same course to study with.

That one sentence answered groundwork's opening question. Everything here grew from it.

## How it was produced

| Setting | Value | What it means |
|---|---|---|
| Depth | Full | All seven phases ran. Standard skips infra, Quick keeps only a short PRD, the stack decision, AGENTS.md and the roadmap |
| Mode | Express | No stop after each phase. Sensible assumptions, each listed under "Assumptions to check" |
| Explain level | Beginner | Terms were explained the first time they appeared |
| Date | 2026-12-20 | The date written into every document |

Express still asks what it cannot guess: the idea, the university and rooms (one university, six library pods; the email domain and course codes are placeholders), the licence (MIT), and permission to run the generator and install packages. Everything else was assumed. The [handbook](docs/HANDBOOK.md#assumptions-to-check) collects the assumptions in one checklist.

> [!NOTE]
> This is a reference example. A real run follows the same structure, file paths and level of detail, but the wording changes from idea to idea.

## What is in here

```text
examples/studybuddy/
├── AGENTS.md                  58 lines: the rules every agent follows
├── CLAUDE.md                  imports AGENTS.md
└── docs/
    ├── HANDBOOK.md            phase status, decisions, assumptions, the first prompt
    ├── product/PRD.md         problem, persona, stories, scope, metrics, risks
    ├── design/DESIGN.md       flows, screens, data model, actions, edge cases
    ├── architecture/          ARCHITECTURE.md and three ADRs
    ├── security/THREAT-MODEL.md   ten threats, access rules, secrets, baseline status
    ├── infra/INFRA.md         environments, CI/CD, backups, costs, spend caps, runbook
    └── roadmap/ROADMAP.md     M0 to M3, with M0 and M1 cut into 15 small tasks
```

The scaffold phase writes code and config into the project (the app, `README.md`, `LICENSE`, CI, lint and test setup). That output is left out here to keep the example about the planning.

## If you have ten minutes

1. [HANDBOOK.md](docs/HANDBOOK.md): where everything is and what state it is in.
2. [PRD.md](docs/product/PRD.md), sections 5 and 6: stories with Must, Should, Could and Won't, and a firm "Not in v1" list.
3. [ADR 0003](docs/architecture/adr/0003-prevent-double-booking-with-exclusion-constraint.md): why "check then book" is a bug, and the one database rule that prevents it.
4. [THREAT-MODEL.md](docs/security/THREAT-MODEL.md), section 6: real access rules in SQL, the part most AI-built apps get wrong.
5. [ROADMAP.md](docs/roadmap/ROADMAP.md), task M0.1: one small loop, written as Goal, Context, Constraints and Done when.
6. [AGENTS.md](AGENTS.md): short on purpose, because it loads into every agent session.

Documents point at each other by id: stories (`US-04`), screens (`SC-05`), actions (`AC-08`), threats (`THR-03`), baseline items (`SB-10`) and tasks (`M1.3`). That is how you check nothing fell through the gaps.

## What changes at other depths and levels

- **Quick** writes a PRD-lite, a stack ADR, a minimal scaffold with a short AGENTS.md, and a roadmap. Design, security and infra are skipped, and their essentials move into AGENTS.md, CI and roadmap tasks.
- **Experienced** keeps the same documents, with fewer inline explanations.

## Try it on your own idea

Install groundwork as described in the [main README](../../README.md), open an empty folder in your coding agent, and run `groundwork`. Pick Guided to approve each document as it is written, or Express to get something like this folder in one go.
