---
name: groundwork-brief
description: Use when starting a new project or idea and there is no PRD yet, or when the existing product brief is vague, too big or out of date. Interviews the user in plain English, one question at a time, about the problem, the people it is for, what v1 must do and what it will not do, then writes docs/product/PRD.md with personas, jobs to be done, user stories with MoSCoW priorities and IDs, MVP scope, non-goals, success metrics, constraints and risks. Gently pushes back on scope creep. Phase 1 of groundwork; also works on its own.
---

# groundwork-brief (phase 1: the brief)

Turn an idea into a clear, small, buildable product brief. This is the most important phase: every later document and every
future AI session refers back to it. It answers **what, for whom and why**, never **how**. Do not mention frameworks, databases
or hosting here; if the user brings them up, note them for the stack phase and move on.

**Finding plugin files.** Templates and reference files live under `${CLAUDE_PLUGIN_ROOT}`. If that variable is not set, the
templates and reference folders sit two levels above this SKILL.md.

## Before you start

1. Read `${CLAUDE_PLUGIN_ROOT}/reference/interview-guide.md` and follow it for every question.
2. If `docs/HANDBOOK.md` exists, read the explain level, mode and summary from it. If it does not exist (this skill is running on
   its own), create it from `${CLAUDE_PLUGIN_ROOT}/templates/HANDBOOK.md`, ask the explain level question from the interview
   guide, and default the mode to Guided.
3. If `docs/product/PRD.md` already exists, read it, tell the user what it covers in two lines, and ask whether to improve it
   (recommended) or start fresh. Never silently overwrite it.
4. Read anything else that describes the idea: a README, notes, an issue, the user's opening message. Do not ask for what is
   already written down.

## The interview

Ask in this order, one question per message. Skip any question that earlier answers already settle. In Express mode, ask only
question 1 plus the deadline and "languages they know" parts of question 9, unless something else is impossible to infer.
Record everything else as an assumption.

1. **The idea and the user** (skip if the orchestrator already asked). "In a sentence or two, what are you building and who is it for?"
2. **The problem.** "What is annoying, slow or impossible for them today?" Ask for a concrete moment: "Tell me about the last
   time this happened to someone." Offer options drawn from their idea, recommended first.
3. **How people cope today.** Offer likely current alternatives (a spreadsheet, a group chat, a competitor, nothing).
   If the honest answer is "nothing, and they don't mind", say gently that this is a risk worth noting.
4. **The main persona.** Propose one persona built from their answers (name, who, goal, frustration) and ask them to confirm or
   correct it. Offer a second persona only if the product clearly has two distinct sides (for example buyers and sellers).
5. **Features, brain dump.** "List everything you imagine it doing. Don't filter; we'll sort it next."
6. **Sorting with MoSCoW.** Propose a priority for each item as a table (Must, Should, Could, Won't) with the reason for each
   Must. Explain MoSCoW inline at Beginner level. Ask: "Does this split look right?"
7. **The MVP cut.** Check the Musts against the scope rules below. If there are too many, propose which to demote and why.
8. **Non-goals.** Propose an explicit "Not in v1" list from the Won'ts and the tempting extras. Ask them to confirm.
9. **Constraints.** One question at a time, each with a default: hours per week (default "about 6 to 10 hours a week of
   evenings"), deadline (default "none, aim for 4 weeks"), budget (default "free tiers only, under 10 a month in your currency
   once live"), languages they know (default "none yet, recommend the most beginner-friendly option"), team (default "just me").
10. **Success metric.** Offer 3 measurable options suited to the idea, recommended first (see the example in the interview guide).
11. **Sensitive areas.** "Will it handle any of these: payments, health data, children under 16, university or employer data,
    location tracking?" Default "None of these". A yes is recorded under constraints and flagged for the security phase.

## Scope rules (coach, do not lecture)

- The MVP should be buildable in roughly **2 to 4 weeks of evenings** by the people the user actually has.
- Aim for 4 to 8 Must stories. Above about 10, propose cuts.
- Red flags to name kindly, with a smaller alternative: payments in v1 (alternative: free first, or a manual invoice),
  real-time collaboration (alternative: refresh to update), two native apps (alternative: one responsive web app), an admin
  dashboard (alternative: use the database dashboard at first), AI features that are not the core (alternative: Later).
- Never refuse a Must the user insists on. Record it and add the scope risk to the Risks table.

## Writing the PRD

Copy `${CLAUDE_PLUGIN_ROOT}/templates/PRD.md` to `docs/product/PRD.md` and fill every section:

- Replace every `{{placeholder}}`. Remove the template's guidance comments once a section is filled. Keep the "Why pros do this" callouts at Beginner level (they teach); remove them at Experienced level.
- Give every story a stable ID (US-01, US-02 ...) in the order Must, Should, Could, Won't. Later phases and the roadmap use
  these IDs. Never renumber. If a story is dropped later, set its priority to "Dropped".
- Write acceptance criteria for every Must story (one to three "Given, when, then" lines each). Shoulds and Coulds can have one
  short line.
- Success metrics must be measurable, with a target and a time frame.
- Risks: always include at least one product risk (nobody uses it) and one execution risk (too big, new skills).
- Anything you inferred rather than heard goes under "Assumptions to check", one checkbox each.
- Unanswered questions go under "Open questions" with an owner (usually the user) and a "decide by" point.
- Set Status to Draft and fill the date.

Then update `docs/HANDBOOK.md`: replace the summary paragraph with the PRD summary, set phase 1 to Draft with today's date, and
roll up assumptions and open questions.

## Quality check before showing it

Reread the PRD as a sceptical product manager and fix anything that fails:

- [ ] The problem is written without mentioning the solution.
- [ ] A stranger could explain the product after reading only the Summary.
- [ ] No technology choices appear anywhere.
- [ ] Every Must has acceptance criteria that someone could actually test.
- [ ] "Not in v1" has at least three items.
- [ ] The MVP plausibly fits the time constraint the user gave.

## Approval

In Guided mode, show the approval gate from the interview guide. Good summary lines: the one-sentence pitch, the persona, the
number of Must stories and the biggest one, the top non-goal, and the success metric. On approval set the status to Approved in
both the PRD and the handbook. When running alone (not under the orchestrator), finish by suggesting the next step: the
groundwork-design skill, or `/groundwork` to continue the full flow.

## Done when

- [ ] `docs/product/PRD.md` exists with no unfilled `{{placeholders}}` and no leftover guidance comments.
- [ ] Every story has an ID and a MoSCoW priority; every Must has acceptance criteria.
- [ ] MVP scope, non-goals, constraints, success metrics and risks are all filled in.
- [ ] Assumptions and open questions are listed (or the sections say "None").
- [ ] `docs/HANDBOOK.md` shows phase 1 as Draft or Approved, with the summary updated.

## Output

- `docs/product/PRD.md`
- `docs/HANDBOOK.md` (updated; created if missing)
