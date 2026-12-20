---
name: groundwork-brief
description: Use when starting a project or idea with no PRD yet, or when the existing brief is vague, too big or out of date. Interviews the user one question at a time about the problem, the people, what v1 must do and what it will not do, then writes docs/product/PRD.md with a persona, user stories with MoSCoW priorities and IDs, scope, non-goals, success metrics, constraints and risks. Imports a specstarter SPEC.md instead of re-asking. Coaches scope kindly. Phase 1 of groundwork; also works alone.
license: MIT
---

# groundwork-brief (phase 1)

Turn an idea into a small, clear, buildable brief. Every later document and AI session refers back to it. It answers what, for whom and why, never how: no frameworks, databases or hosting. If the user names one, note it for the stack phase and move on.

## Before you start

1. Follow `references/interview-guide.md` (question format, modes, depth, gate). Read Depth, Mode and Explain level from `docs/HANDBOOK.md` if it exists.
2. If `docs/product/PRD.md` exists, summarise it in two lines and ask whether to improve it (recommended) or start fresh. Never overwrite silently.
3. If `SPEC.md` exists, import it with `references/specstarter-import.md`, then ask only what it does not answer.
4. Read any README, notes or issue that describes the idea. Do not ask for what is written down.

## The interview

Skip anything already answered. Ask in this order:

1. **Idea and user** (skip if the orchestrator asked): what are you building and who is it for?
2. **The problem:** "Tell me about the last time this annoyed someone." Offer options drawn from the idea.
3. **How people cope today:** a spreadsheet, a group chat, a competitor, nothing. If "nothing, and they don't mind", say gently that this is a risk.
4. **The persona:** propose one (name, who, goal, frustration) and ask to confirm. A second only if there are two distinct sides.
5. **Features, brain dump:** "List everything you imagine. Don't filter."
6. **MoSCoW:** propose Must, Should, Could, Won't as a table with a reason for each Must. Ask if it looks right. Explain MoSCoW inline at Beginner level.
7. **The MVP cut and non-goals:** apply `references/scope-coaching.md`, propose a "Not in v1" list, ask to confirm.
8. **Constraints**, one at a time with defaults: hours per week (6 to 10 evenings), deadline (none, aim for 4 weeks), budget (free tiers, under 10 a month once live), languages known (none, recommend the most beginner-friendly), team (just me).
9. **Success metric:** offer 3 measurable options, recommended first.
10. **Sensitive areas:** payments, health data, children under 16, university or employer data, location. Default none. A yes is recorded as a constraint and flagged for the security phase.

**Express:** ask question 1 plus the deadline and languages from 8. Everything else is an assumption.
**Quick depth:** ask 1, 5 with 6 and 7 merged, and the hours and languages from 8. Write a PRD-lite with sections 1, 2, 3, 5, 6 and 9 only.

## Write the PRD

Copy `assets/PRD.md` to `docs/product/PRD.md`. Target length: one to two pages.

- Give every story a stable ID (US-01, US-02) in order Must, Should, Could, Won't. Never renumber. A dropped story becomes "Dropped".
- Every Must has one to three "Given, when, then" criteria a stranger could test. Shoulds and Coulds get one short line.
- Aim for 4 to 8 Musts. Above about 10, propose cuts. Never refuse a Must the user insists on: record it and add a scope risk.
- Metrics have a number and a time frame. Risks include one product risk (nobody uses it) and one execution risk (too big, new skills).
- Anything inferred goes under "Assumptions to check", one checkbox each. Unknowns go under "Open questions" with an owner.
- Set Status to Draft and fill the date. Update the handbook summary with the PRD summary.

## Check before showing it

- [ ] The problem is written without mentioning the solution, and no technology appears.
- [ ] A stranger could explain the product from the Summary alone.
- [ ] Every Must has testable acceptance criteria, and "Not in v1" has at least three items.
- [ ] The MVP plausibly fits the user's time.

Gate points: the one-sentence pitch, the persona, the number of Musts and the biggest, the top non-goal, the success metric. Running alone, suggest groundwork-design next.

## Done when

- [ ] `docs/product/PRD.md` exists with no placeholders and every section filled or removed.
- [ ] Every story has an ID and priority; every Must has acceptance criteria.
- [ ] Assumptions and open questions are listed.
- [ ] `docs/HANDBOOK.md` (if present) shows phase 1 as Draft or Approved.

## References

- `references/interview-guide.md`, `references/scope-coaching.md`, `references/specstarter-import.md`
- `assets/PRD.md`
