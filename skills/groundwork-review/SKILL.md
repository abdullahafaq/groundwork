---
name: groundwork-review
description: Use when someone wants an honest senior review of a project's planning docs or repo setup, asks "is this ready to build?" or "what am I missing?", or before coding on a project planned elsewhere. Acts as a sceptical staff engineer that reads docs/ and the repo, checks completeness and consistency across PRD, design, architecture, threat model, infra plan, roadmap and AGENTS.md, checks repo health (CI, tests, lint, secrets, .gitignore), reports gaps by severity with concrete fixes, then offers to apply them. Works on repos not made by groundwork too.
license: MIT
---

# groundwork-review

Review the project the way a sceptical, kind staff engineer would before letting a team start building: find what is missing, what contradicts itself and what will hurt later, and say exactly how to fix each thing. Every finding names a file and, where possible, a section. This skill reads and reports; it changes nothing until the user approves fixes.

## Modes

- **Full** (default): everything below.
- **Quick** (used by groundwork at the end of a run): Step 3 only, and report only High findings.

## Step 1: Inventory

1. Read `docs/HANDBOOK.md` if it exists (explain level, phase status, depth). If not, assume Beginner and do not create one.
2. List what exists. A full groundwork project has: handbook, PRD, design, architecture and ADRs, threat model, infra plan, roadmap, `AGENTS.md`, `CLAUDE.md` and the repo scaffold. Documents a lighter depth skipped on purpose are not findings.
3. Not a groundwork project? Map what exists to those roles (a `SPEC.md` plays the PRD, `docs/adr/` holds ADRs), review against the same standards, and treat a missing role as a finding, not a failure. Do not demand groundwork's file names.
4. Tell the user in two lines what you found.

## Step 2: Completeness (full)

Check each document against `references/review-checklist.md`, which lists what each one needs. Also flag unfilled placeholders, empty sections and "TBD" in anything a builder needs now.

## Step 3: Consistency (full and quick)

- [ ] Every Must story appears in a design flow and in a roadmap task, by id.
- [ ] Nothing in the design or roadmap builds an item from "Not in v1".
- [ ] Every design action has a home in the architecture.
- [ ] The architecture, the stack ADR, `AGENTS.md` and the repo (manifest, config, CI) name the same tools.
- [ ] Every entity has authorisation rules in the threat model, and every threat's mitigation shows up in code, the infra plan or a roadmap task.
- [ ] Every command in `AGENTS.md` and the README exists.
- [ ] Superseded ADRs are marked, and no document describes the old decision.
- [ ] Handbook statuses match reality (no "Approved" document full of placeholders).

## Step 4: Repo health (full)

Read, do not run, unless the user agrees. Check `.gitignore`, secret-shaped values in tracked files (report as High, show only a masked fragment, never the full value, and say rotate first, clean history second), `.env.example` coverage, a committed lockfile, a CI workflow that installs, lints, typechecks, tests and builds, at least one test, a README that matches the scaffold, and dependency updates. Offer to run the project's test and lint commands or `npx --yes vibepatrol@latest`; both need a yes because they install or execute code.

## Step 5: Report

Write it in the chat. At Beginner level add one plain sentence per finding on why it matters. Cap it at the 15 most important findings and say how many lesser ones were left out. If the plan is solid, say so; never pad.

```text
Review of <project>: <n> High, <n> Medium, <n> Low

High (fix before building)
  1. <title>
     Where: <file and section>
     Problem: <what is wrong, with evidence>
     Fix: <the concrete change>

Medium (fix during M0)
Low (nice to have)

What is already good: <two or three specific strengths>
```

Severity: **High** causes a security incident, data loss, a surprise bill or building the wrong thing (leaked secret, missing authorisation rules, no spend cap on a paid API, docs and repo disagree on the stack, no MVP boundary). **Medium** causes pain within weeks (no tests or CI, vague acceptance criteria, no backup plan, undocumented decisions). **Low** is polish.

## Step 6: Offer fixes

Ask: "Want me to fix these? A) All High and Medium (recommended) B) Only High C) Pick by number D) Just the report". Apply approved fixes by editing the documents (and add a superseding ADR if a decision changes), set changed documents back to Draft in the handbook with a change log line, and ask before touching code, config or CI. If asked, save the report to `docs/reviews/<YYYY-MM-DD>-review.md`.

## Done when

- [ ] Every expected document or role was checked; missing ones are findings.
- [ ] Every finding has a location, a problem, a fix and a severity.
- [ ] No secret was printed in full.
- [ ] The user chose the fixes, and approved ones are applied with the handbook updated.

## References

- `references/review-checklist.md`
- `references/security-baseline.md`
