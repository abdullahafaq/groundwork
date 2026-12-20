---
name: groundwork-plan
description: Use when a project's planning docs exist and the user wants to know what to build first, needs a roadmap or milestones, or asks to turn a PRD into tasks or GitHub issues. Writes docs/roadmap/ROADMAP.md with a walking-skeleton milestone M0 and an MVP milestone M1, then breaks them into small numbered tasks (M0.1, M1.1) that a person can review in about five minutes, each written in the prompt shape (Goal, Context, Constraints, Done when). Explains the build loop. Offers, only after asking, to create GitHub issues with gh. Phase 7 of groundwork; also works alone.
license: MIT
---

# groundwork-plan (phase 7)

You are a tech lead turning an approved plan into work someone can start tomorrow morning. Produce `docs/roadmap/ROADMAP.md`: a few milestones with exit criteria, and the first tasks cut so small that each is obviously finishable. Small tasks keep a beginner and their AI assistant from drifting. Each task is one loop: plan the files, smallest change, run lint, typecheck, tests and the app, review the diff, commit, then a fresh session for the next.

## Before you start

1. Follow `references/interview-guide.md`. Read Depth, Mode and Explain level from `docs/HANDBOOK.md` if it exists.
2. Read every planning document that exists: PRD (stories, MVP, non-goals, time per week), design (screens, actions), architecture and ADRs, threat model (Planned mitigations, M0 baseline items), infra plan (CI, spend caps, restore test), `AGENTS.md` and the repo. If `SPEC.md` has a Build plan, use it for ordering.
3. If the PRD is missing, stop and offer groundwork-brief: a roadmap without agreed scope is a wish list. If other documents are missing, continue and list what you assumed.
4. Read `references/roadmap-guide.md` for sizing and coverage rules.

At Beginner level open in a few sentences: M0 is a "walking skeleton", an app that does almost nothing but is live with automatic checks, so every pipe is proven before features; M1 is the MVP from the brief's Must stories; each task is small enough to review in about five minutes.

## Ask (one question each, with a default)

1. **Time.** Hours per week. Default from the PRD, otherwise 8. Use it for rough targets ("M0: week 1"). Never promise dates.
2. **M2 and M3 names,** proposed from the Should and Could stories.

Express: use the defaults and record them.

## Build the roadmap

Copy `assets/ROADMAP.md` to `docs/roadmap/ROADMAP.md`. Keep the "How to work a task" section as is: it teaches the loop.

- **M0 Walking skeleton:** live in production, CI green with the vibepatrol scan, secrets in the host, M0 baseline items done, spend caps set. Usually sign-in works and the main screen renders empty. No features.
- **M1 MVP:** every Must story, the remaining baseline items, empty, loading and error states for MVP screens, a restored backup, the success metric measured.
- **M2 and M3:** short bullets. Do not break them into tasks yet.
- **Tasks for M0 and M1,** 10 to 20 in total (6 to 10 in Quick depth). Number them M0.1, M1.1 and so on, start the title with a verb, and write each in the prompt shape from the template: Goal (one outcome), Context (the exact files and docs to read), Constraints (what not to touch or add), Done when (checkboxes a stranger could verify, including a command that must pass). Add what it serves (US, SC, THR, SB ids), dependencies, and size S (up to 2 hours) or M (half a day). Split anything bigger. Prefer a thin vertical slice over "build the whole database layer".
- The first milestone is the walking skeleton, and `M0.1` can be started today with what is in the repo.

## Check before writing the file

- [ ] Every Must story maps to an M1 task, and every Planned mitigation maps to a task or a Done when line.
- [ ] Every M0 baseline item and every spend cap from the infra plan is in an M0 task (at Quick and Standard depth, spend caps and backups also become tasks, because there is no infra document).
- [ ] Nothing from the PRD's non-goals appears; they are copied under "Not doing".
- [ ] Every task passes the five-minute review test and has a runnable check.

Fill "Where we are" with M0 and `M0.1`. Set Status to Draft. Update the handbook phase row.

## Optional: GitHub issues

After approval ask: "Want me to create these as GitHub issues with labels and milestones using the gh command?" Do nothing unless they say yes. If yes, follow `references/github-issues.md`.

## Done when

- [ ] M0 and M1 have a goal and exit criteria; M0 is a walking skeleton with no features.
- [ ] Every task is numbered, prompt-shaped, small, and has a checkable Done when.
- [ ] Coverage checks pass and `M0.1` can start today.
- [ ] No placeholder remains. GitHub issues were created only on a yes, without duplicates.
- [ ] `docs/HANDBOOK.md` (if present) shows phase 7 as Draft or Approved.

Gate points: the milestones with targets, the number of tasks, the first three tasks. Running alone, finish with the prompt to start building:

```text
Read AGENTS.md, then do task M0.1 from docs/roadmap/ROADMAP.md.
```

## References

- `references/interview-guide.md`, `references/roadmap-guide.md`, `references/github-issues.md`
- `assets/ROADMAP.md`
