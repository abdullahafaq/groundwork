# {{project_name}} handbook

<!--
groundwork guidance (delete these comments once the handbook is filled in):
- This file is the front door to the project. Humans read it to get oriented; AI agents read it before touching code.
- The orchestrator (/groundwork) reads the "Phase status" table to resume. Keep the phase names, numbers and status words
  exactly as written: Not started, Draft, Approved, Skipped. Do not rename rows or add new statuses.
- Paths in this file are relative to docs/. When you write the real handbook, turn each path into a relative Markdown link.
-->

{{one_paragraph_summary}}

<!-- One paragraph, 3 to 5 sentences: what it is, who it is for, the core problem it solves, and what v1 will and will not do.
     Copy the substance from the PRD summary once the brief is approved. Until then, use the user's own opening sentence. -->

> **Why pros do this:** every healthy project has one page that tells a newcomer where everything is and what state it is in.
> Without it, knowledge lives in someone's head (or a chat history that disappears), and every new session starts from zero.

## Start here

If you are new to this project (human or AI agent), read in this order:

1. This handbook (you are here).
2. `product/PRD.md`: what we are building and, just as important, what we are not building.
3. `architecture/ARCHITECTURE.md`: how the pieces fit together and why we chose them.
4. `../AGENTS.md`: the working rules for anyone, or any agent, changing code in this repo.
5. `roadmap/ROADMAP.md`: what to work on next.

## Phase status

<!-- Update a row every time a phase changes state. "Last updated" uses YYYY-MM-DD. Keep Notes short (one line). -->

| # | Phase    | Document                                   | Status      | Last updated | Notes |
|---|----------|--------------------------------------------|-------------|--------------|-------|
| 1 | Brief    | `product/PRD.md`                           | Not started |              |       |
| 2 | Design   | `design/DESIGN.md`                         | Not started |              |       |
| 3 | Stack    | `architecture/ARCHITECTURE.md` and `architecture/adr/` | Not started |  |       |
| 4 | Security | `security/THREAT-MODEL.md`                 | Not started |              |       |
| 5 | Infra    | `infra/INFRA.md`                           | Not started |              |       |
| 6 | Scaffold | Repo files, `../AGENTS.md`, `../CLAUDE.md` | Not started |              |       |
| 7 | Plan     | `roadmap/ROADMAP.md`                       | Not started |              |       |

**Status key:** Not started (nothing written yet) · Draft (written, waiting for your review) · Approved (you signed it off) ·
Skipped (you chose to skip it; the Notes column says why).

## Session settings

<!-- The orchestrator writes these at the start and reads them when it resumes, so the experience stays the same across sessions.
     Explain level is Beginner or Experienced. Mode is Guided or Express. -->

| Setting       | Value                   |
|---------------|-------------------------|
| Explain level | {{explain_level}}       |
| Mode          | {{mode}}                |
| Started       | {{start_date}}          |
| Last session  | {{last_session_date}}   |
| Owner         | {{owner}}               |

## Key decisions

<!-- One row per ADR in architecture/adr/. Newest at the bottom. Link the file when you fill this in. -->

| ADR  | Decision                         | Status   | Date        |
|------|----------------------------------|----------|-------------|
| 0001 | Record architecture decisions    | Accepted | {{date}}    |
| 0002 | {{stack_decision_title}}         | Accepted | {{date}}    |

## Assumptions to check

<!-- Roll up every item listed under "Assumptions to check" in the phase documents, so the user can review them in one place.
     Format: - [ ] Assumption (source document, section). Tick an item once the user confirms it, or fix the document if it was wrong. -->

- [ ] {{assumption}} ({{source_document}})

## Open questions

<!-- Questions nobody can answer yet. Each one needs an owner and a "decide by" point, or it will never get answered. -->

| Question         | Owner      | Decide by              | Source         |
|------------------|------------|------------------------|----------------|
| {{question}}     | {{owner}}  | {{milestone_or_date}}  | {{document}}   |

## How to resume

Open this folder in your coding agent and run `/groundwork`. It reads this handbook and picks up at the first phase that is
not Approved or Skipped. You can also run any phase on its own (for example the groundwork-security skill) to redo one document.

When the plan is approved, start building with this prompt:

<!-- Use the ID of the first task in the roadmap, for example M0.1. -->

```text
Read AGENTS.md and docs/HANDBOOK.md, then do task {{first_task_id}} from docs/roadmap/ROADMAP.md.
```

## Change log

<!-- One line per meaningful change to the plan, newest first. This is how future you understands why things look the way they do. -->

| Date      | Change                                  |
|-----------|-----------------------------------------|
| {{date}}  | Handbook created.                       |
