---
name: groundwork-stack
description: Use when a project needs its technology chosen or its architecture written down, usually after the PRD and design exist and before any code. Classifies the project type, recommends a boring, well-supported stack from the groundwork defaults unless the user has a real reason to differ, shows trade-offs, then writes docs/architecture/ARCHITECTURE.md (system diagram, components, stack table with reasons, key flow, limits) plus ADR 0001 and the stack ADR 0002. Covers AI and LLM apps. Phase 3 of groundwork; also works alone.
license: MIT
---

# groundwork-stack (phase 3)

Choose the stack and write down the architecture with the reasons, so nobody (human or AI) quietly swaps the database in month two. Principle: choose boring technology. Fewest moving parts, managed services over self-hosting, tools with great docs that beginners and AI assistants both know.

## Before you start

1. Follow `references/interview-guide.md`. Read Depth, Mode and Explain level from `docs/HANDBOOK.md` if it exists.
2. Read `references/stack-defaults.md`: the classification table and only the section for this project type.
3. Read `docs/product/PRD.md` (constraints: skills, budget, time, platform, legal) and `docs/design/DESIGN.md` (shape, entities, actions). If the PRD is missing, offer groundwork-brief first. If only the design is missing, continue, say the architecture will be less precise, and list that as an assumption.
4. Look at the repo. If code exists, the existing stack is the default: document it, and recommend changes only with a clear reason. If `SPEC.md` has a Stack section, it is the default too.
5. If `docs/architecture/ARCHITECTURE.md` exists, summarise it and ask whether to improve it (recommended) or start fresh.

## Choose the stack

1. **Classify** the project with the table in the stack defaults. If it fits two types, pick the one where users spend their time and say why in a line.
2. **Start from that type's default,** then adjust in this order: a hard requirement in the PRD; the languages the user already knows (never make a beginner learn a new language and build a first product at once); budget (prefer free tiers that fit the success metric); the design's needs, checked against each "Do not use this when" note.
3. **Present one message:** a short table of the recommended stack and 1 or 2 alternatives (best for, learning curve, cost while small, main downside), then: "A) Recommended stack (recommended) B) Alternative C) Alternative D) You have a specific stack, or want me to suggest the best fit: tell me". At Beginner level explain each layer in a few words.
4. **If the user picks something outside the defaults,** respect it. Check it against the design and constraints, name any real risk once, record the trade-offs in ADR 0002, and do not argue twice.
5. **Never write version numbers from memory.** Write "current stable". The scaffold pins real versions.
6. **AI or LLM projects:** read `references/ai-apps.md` and fill the AI section of the architecture completely.

## Write it

**Quick depth:** write only ADR 0002, with the stack table inside it. Skip `ARCHITECTURE.md`; the scaffold takes the layout from the ADR.

Otherwise copy `assets/ARCHITECTURE.md` to `docs/architecture/ARCHITECTURE.md`. Target length: two to three pages.

- The diagram shows every component that runs code or stores data, plus external services, with the client marked untrusted.
- Each "Why" is one sentence about this project, not a sales line. Every row points to an ADR.
- The key flow is the most important flow from the design, including the permission check and validation.
- Data: say how schema changes happen (migration files in git, never by hand in production).
- The repo layout is exactly what the scaffold will create, top-level folders only.
- Limits: be honest about what breaks first. Do not design for millions of users.
- Delete the AI section unless the project calls a model. Set Status to Draft.

**ADRs** in `docs/architecture/adr/`: copy `assets/0001-record-architecture-decisions.md` as is (fill the date). Write `0002-<stack-choice>.md` from `assets/ADR.md` with a kebab-case slug, listing every option you presented including the rejected ones. A big separable choice (a separate auth or AI provider) may get its own ADR. Add every ADR to the Decisions table and the handbook's Key decisions.

## Make the design concrete

When a design exists, go back to `docs/design/DESIGN.md` without changing what the product does: swap plain types for the database's real ones, add a short schema sketch, and say how each action runs on this stack. If that reveals a real design change, tell the user and set the design back to Draft.

## Check before showing it

- [ ] Every design action has a component, and every entity has a home in data storage.
- [ ] The stack respects every PRD constraint, or the ADR explains the exception.
- [ ] Monthly cost while small fits the budget. If not, say so and offer a cheaper option.
- [ ] No component exists that no story needs.

Gate points: project type, the stack in one line, where it is hosted, cost while small, first scaling limit. On approval ARCHITECTURE.md is Approved and ADR 0002 is Accepted. A later stack change gets a superseding ADR, and the scaffold and later phases go back to Draft. Running alone, suggest groundwork-security next.

## Done when

- [ ] Standard and Full: `docs/architecture/ARCHITECTURE.md` and ADRs 0001 and 0002 exist with no placeholders. Quick: ADR 0002 exists with no placeholders, and no `ARCHITECTURE.md` was written.
- [ ] AI projects document server-only calls, prompts, evals, cost per request and limits.
- [ ] `docs/HANDBOOK.md` (if present) shows phase 3 and the ADRs written under Key decisions.

## References

- `references/interview-guide.md`, `references/stack-defaults.md`, `references/ai-apps.md`
- `assets/ARCHITECTURE.md`, `assets/ADR.md`, `assets/0001-record-architecture-decisions.md`
