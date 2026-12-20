---
name: groundwork-stack
description: Use when a project needs its technology chosen or its architecture written down, typically after the PRD and design exist and before any code. Classifies the project type, recommends a boring, well-supported stack from the groundwork stack defaults unless the user has a real reason to differ, explains trade-offs in a table, then writes docs/architecture/ARCHITECTURE.md (Mermaid system diagram, components, stack table with reasons, key flow, scaling limits) plus ADR 0001 (record architecture decisions) and ADR 0002 (the stack choice). Covers AI/LLM apps specifically. Phase 3 of groundwork; also works on its own.
---

# groundwork-stack (phase 3: architecture and stack)

Choose the stack and write down the architecture, with the reasoning, so nobody (human or AI) quietly swaps the database in
month two. The guiding principle is **choose boring technology**: the fewest moving parts, managed services over
self-hosting, and tools with great docs that beginners and AI assistants both know well.

**Finding plugin files.** Templates and reference files live under `${CLAUDE_PLUGIN_ROOT}`. If that variable is not set, the
templates and reference folders sit two levels above this SKILL.md.

## Before you start

1. Read `${CLAUDE_PLUGIN_ROOT}/reference/interview-guide.md` and `${CLAUDE_PLUGIN_ROOT}/reference/stack-defaults.md` in full.
2. Read `docs/HANDBOOK.md` for the explain level and mode (create it from `${CLAUDE_PLUGIN_ROOT}/templates/HANDBOOK.md` if
   missing).
3. Read `docs/product/PRD.md` (especially Constraints: skills, budget, time, platform, legal) and `docs/design/DESIGN.md`
   (product shape, entities, actions, edge cases). If the PRD is missing, offer to run the groundwork-brief skill first. If only
   the design is missing, you may continue, but say the architecture will be less precise and list that under
   "Assumptions to check".
4. Look at the repo. If code already exists, the existing stack is the default: document it rather than replacing it, and only
   recommend changes with a clear reason.
5. If `docs/architecture/ARCHITECTURE.md` exists, summarise it and ask whether to improve it (recommended) or start fresh.

## Choose the stack

1. **Classify** the project using the table in the stack defaults. If it fits two types, pick the one that describes where users
   spend their time, and say why in one line.
2. **Start from that type's default.** Then adjust for the user, in this priority order:
   1. A hard requirement in the PRD (platform, offline use, data location, a course or employer that mandates a tool).
   2. The languages the user already knows. Never make a beginner learn a new language and build their first product at once.
   3. Budget. Prefer providers with a free tier that fits the PRD's success metric.
   4. The design's needs (heavy real-time, long background jobs, file uploads, AI calls). Check each "Do not use this when"
      note in the stack defaults against the design.
3. **Present the recommendation** as one message: a short table with the recommended stack and 1 or 2 alternatives, columns for
   "Best for", "Learning curve", "Cost while small" and "Main downside", then:
   "A) Recommended stack (recommended) B) Alternative 1 C) Alternative 2 D) I want something specific: tell me".
   At Beginner level, explain each layer in a few words (for example "Supabase: your database, sign-in and file storage in one
   managed service").
4. **If the user picks something outside the defaults,** respect it. Check it against the design and constraints and name any
   real risk once, plainly. Record the trade-offs in ADR 0002. Do not argue twice.
5. **Never write version numbers from memory.** Write "current stable" (or "current LTS"). The scaffold phase pins real versions.

## AI/LLM projects (required when the product calls a language model)

Fill section 10 of the architecture template completely:

- Model calls run only on the server. The provider key never reaches the browser or app bundle.
- Streaming is on for anything chat-like.
- Prompts live as versioned files in the repo (for example `prompts/`), and a small `evals/` folder holds 10 to 30 real example
  inputs with what a good answer must contain.
- Estimate cost per request: input tokens times input price plus output tokens times output price. Show the arithmetic, use
  prices from the provider's pricing page if you can check it, and otherwise mark the prices as assumptions to check.
- Per-user rate limits, a max input length, and a monthly spend limit at the provider.
- Default to a smaller, cheaper model; use a larger one only where evals show it is needed.

## Writing the architecture

Copy `${CLAUDE_PLUGIN_ROOT}/templates/ARCHITECTURE.md` to `docs/architecture/ARCHITECTURE.md` and fill every section:

- Replace every `{{placeholder}}`, remove guidance comments once filled, and keep the "Why pros do this" callouts at Beginner level (remove them at Experienced level).
- **System diagram:** every component that runs code or stores data, plus external services, with labelled arrows and the
  client marked as untrusted.
- **Stack table:** each "Why" is one sentence about *this* project, not a sales line. Every row points to ADR 0002 (or a later ADR).
- **Key flow:** walk the most important flow from the design as a Mermaid `sequenceDiagram`, including the permission check
  and input validation.
- **Data storage:** say how schema changes happen (migration files in the repo, applied by a pipeline, never by hand in production).
- **Repository layout:** the folder tree the scaffold will create. The scaffold must match it.
- **Limits:** be honest about what breaks first. Do not design for millions of users.
- Delete section 10 if the project does not call a language model.
- Set Status to Draft and fill the date.

## Writing the ADRs

Create `docs/architecture/adr/` and write two ADRs from `${CLAUDE_PLUGIN_ROOT}/templates/ADR.md`:

1. **`0001-record-architecture-decisions.md`**, status Accepted.
   - Context: the project needs a lightweight way to record significant technical decisions and their reasons, so future
     contributors and AI agents understand why things are the way they are.
   - Decision: we will record each significant decision as an ADR in `docs/architecture/adr/`, numbered in order, using
     Michael Nygard's format (context, decision, consequences). ADRs are never rewritten; a changed decision gets a new ADR
     that supersedes the old one.
   - Consequences: a little writing per decision; a clear, searchable history; new contributors and agents can catch up quickly.
2. **`0002-<stack-choice>.md`**, status Accepted once the user approves. Use a kebab-case slug naming the choice, for example
   `0002-nextjs-supabase-vercel.md`. Fill "Options considered" with the options you presented, including the ones rejected.

If a choice is big and separable (for example a separate auth provider, or an AI provider), it may get its own ADR (0003, 0004 ...).
Add every ADR to the "Decisions" table in the architecture document and to "Key decisions" in `docs/HANDBOOK.md`.

## Make the design concrete

Once the stack is chosen, go back to `docs/design/DESIGN.md` and, without changing what the product does:

- In the data model, swap the plain types for the database's real ones (for example `uuid`, `text`, `timestamptz`) and add a
  short schema sketch that the first migration will follow.
- In the actions table, say how each action runs on this stack (for example "server action", "route handler", "CLI command").
- Add a change log line ("Stack phase: added concrete types, schema sketch and how actions run") and keep the design's status.
  If this reveals a real design change, tell the user and set the design back to Draft.

## Consistency check before showing it

- [ ] Every action in the design has a component that handles it.
- [ ] Every entity in the design has a home in the data storage section.
- [ ] The stack respects every constraint in the PRD, or the ADR explains the exception.
- [ ] Monthly cost while small fits the PRD budget. If not, say so plainly and offer a cheaper option.
- [ ] No component exists that no story needs.

## Approval

In Guided mode, show the approval gate from the interview guide. Good summary lines: project type, the stack in one line, where
it is hosted, the expected cost while small, and the first scaling limit. On approval set ARCHITECTURE.md to Approved, ADR 0002
to Accepted, and phase 3 to Approved in the handbook. When running alone, suggest the next step: the groundwork-security skill,
or `/groundwork` to continue the full flow.

If the user later changes the stack, write a new ADR that supersedes 0002, update the architecture, and set the scaffold and any
later phases back to Draft.

## Done when

- [ ] `docs/architecture/ARCHITECTURE.md` exists with diagram, components, stack table, key flow, storage, layout and limits filled in.
- [ ] `docs/architecture/adr/0001-record-architecture-decisions.md` and `docs/architecture/adr/0002-<stack-choice>.md` exist.
- [ ] For AI projects: server-only calls, streaming, prompts folder, evals folder and cost per request are all documented.
- [ ] The consistency check above passes.
- [ ] `docs/HANDBOOK.md` shows phase 3 as Draft or Approved and lists both ADRs under "Key decisions".

## Output

- `docs/architecture/ARCHITECTURE.md`
- `docs/architecture/adr/0001-record-architecture-decisions.md`
- `docs/architecture/adr/0002-<stack-choice>.md` (plus 0003 and up if needed)
- `docs/design/DESIGN.md` (updated with concrete types, a schema sketch and how actions run)
- `docs/HANDBOOK.md` (updated; created if missing)
