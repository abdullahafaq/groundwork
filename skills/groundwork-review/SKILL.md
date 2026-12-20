---
name: groundwork-review
description: Use when someone wants an honest senior review of a project's planning docs or repo setup, asks "is this ready to build?", "what am I missing?", or "review my PRD/architecture", or before starting to code on a project planned elsewhere. Acts as a sceptical staff engineer that reads docs/ and the repo, checks completeness and consistency across PRD, design, architecture, threat model, infra plan, roadmap and AGENTS.md, checks repo health (CI, tests, lint, secrets, .gitignore), and reports gaps by severity with concrete fixes, then offers to apply them. Works on repos not created by groundwork too.
---

# groundwork-review (staff engineer review)

Review the project the way a sceptical, kind staff engineer would before letting a team start building: find what is missing,
what contradicts itself and what will hurt later, and say exactly how to fix each thing. Be specific and evidence-based. Every
finding names a file and, where possible, a section or line.

This skill reads and reports. It changes nothing until the user approves fixes.

**Finding plugin files.** Templates and reference files live under `${CLAUDE_PLUGIN_ROOT}`. If that variable is not set, the
templates and reference folders sit two levels above this SKILL.md.

## Modes

- **Full review** (default when the user runs this skill): everything below.
- **Quick review** (used by `/groundwork` at the end of a run): only the consistency checks, and report only High findings.

## Step 1: Inventory

1. Read `docs/HANDBOOK.md` if it exists, for the explain level and phase status. If it does not, assume the Beginner explain
   level and do not create a handbook during the review.
2. List what exists. For a groundwork project, the expected set is:
   `docs/HANDBOOK.md`, `docs/product/PRD.md`, `docs/design/DESIGN.md`, `docs/architecture/ARCHITECTURE.md`,
   `docs/architecture/adr/`, `docs/security/THREAT-MODEL.md`, `docs/infra/INFRA.md`, `docs/roadmap/ROADMAP.md`, `AGENTS.md`,
   `CLAUDE.md`, plus the repo scaffold (README, licence, `.gitignore`, `.env.example`, lint and test config, CI workflow,
   contributing and security policies).
3. **Not a groundwork project?** Map what exists to those roles (for example a `SPEC.md` plays the PRD's role, `docs/adr/`
   holds ADRs). Review what is there against the same standards, and treat a missing role as a finding, not a failure of the
   project. Do not demand groundwork's exact file names.
4. Tell the user in two lines what you found and that the review is starting.

## Step 2: Completeness (full review)

Check each document has the substance its role needs. Use the matching template under `${CLAUDE_PLUGIN_ROOT}/templates/` as the
checklist: `PRD.md`, `DESIGN.md`, `ARCHITECTURE.md`, `ADR.md`, `THREAT-MODEL.md`, `INFRA.md`, `ROADMAP.md` and `AGENTS.md`.
Flag any of these as findings:

- Unfilled `{{placeholders}}`, empty sections, or "TBD" in anything a builder needs now.
- PRD: no non-goals, no measurable success metric, Must stories without acceptance criteria, more than about 10 Musts.
- Design: no data ownership rules, screens without empty or error states, actions without "who can call".
- Architecture: stack choices with no reason, no ADR for the stack, a diagram that disagrees with the text, AI calls with no
  cost estimate or spend control.
- Threat model: compare against `${CLAUDE_PLUGIN_ROOT}/reference/security-baseline.md`; any unticked baseline item without a
  roadmap task is a finding.
- Infra: no backup or restore plan, no cost estimate, no spend caps or billing alerts, no runbook for a leaked key.
- Roadmap: no walking skeleton milestone, tasks bigger than about half a day, tasks without acceptance criteria.

## Step 3: Consistency (full and quick review)

These are the checks that catch real bugs in a plan:

- [ ] Every Must story in the PRD appears in a design flow and in a roadmap task (by story ID).
- [ ] Nothing in the design or roadmap builds an item from the PRD's "Not in v1" list.
- [ ] Every design action has a home in the architecture's components.
- [ ] The stack in `ARCHITECTURE.md`, the latest stack ADR, `AGENTS.md` and the actual repo (package manifest, config files,
      CI) all name the same tools.
- [ ] Every entity in the design has authorisation rules in the threat model, and every threat has a mitigation that shows up in
      the code, the infra plan or a roadmap task.
- [ ] Every command in `AGENTS.md` and the README exists (for example in `package.json` scripts).
- [ ] Superseded ADRs are marked as such, and no document still describes the old decision.
- [ ] `docs/HANDBOOK.md` statuses match reality (no "Approved" document full of placeholders).

## Step 4: Repo health (full review)

Read, do not run, unless the user agrees. Check:

- `.gitignore` covers `.env` and local env files, build output, dependency folders and OS clutter.
- No secret-shaped values in tracked files (API key prefixes, private key blocks, connection strings with passwords). If you
  find one, report it as High, show only a masked fragment, and say to rotate the key first, then remove it from history.
  Never print the full value.
- `.env.example` exists and lists every variable the code reads, with fake values.
- A lockfile is committed. A CI workflow runs install, lint, typecheck (if typed), test and build.
- At least one test exists and the test command is wired up.
- README says what it is and how to run it, and the commands match the scaffold.
- Dependency updates are configured (Dependabot, Renovate or similar).

Optionally offer to run the project's test and lint commands, or the safety scanner `npx --yes vibepatrol@latest`. Both need the
user's yes first, because they install or execute code.

## Step 5: Report

Write the report in the chat. Use the explain level: at Beginner level add one plain sentence per finding on why it matters.

```text
Review of <project>: <n> High, <n> Medium, <n> Low

High (fix before building)
  1. <title>
     Where: <file and section>
     Problem: <what is wrong, with evidence>
     Fix: <the concrete change>

Medium (fix during M0)
  ...

Low (nice to have)
  ...

What is already good: <two or three specific strengths>
```

Severity rules:

- **High:** will cause a security incident, data loss, surprise bills, or building the wrong thing. Leaked secrets, missing
  authorisation rules, no spend cap on a paid API, stack mismatch between docs and repo, no MVP boundary.
- **Medium:** will cause pain within weeks. Missing tests or CI, vague acceptance criteria, no backup plan, undocumented decisions.
- **Low:** polish. Wording, missing diagrams, small inconsistencies that do not change behaviour.

Cap the report at the 15 most important findings and say how many lesser ones were left out. Never pad it: if the plan is solid,
say so.

## Step 6: Offer fixes

Ask: "Want me to fix these? A) All High and Medium (recommended) B) Only High C) Pick by number D) Just the report".
Apply approved fixes by editing the affected documents (and adding a superseding ADR if a decision changes). Set any changed
groundwork document back to Draft in `docs/HANDBOOK.md` and add a change log line. Ask before touching code, config or CI files.
If the user wants the report saved, write it to `docs/reviews/<YYYY-MM-DD>-review.md`.

## Done when

- [ ] Every expected document or role was checked, and missing ones are listed as findings.
- [ ] Every finding has a location, a problem and a concrete fix, with a severity.
- [ ] No secret was printed in full.
- [ ] The user chose which fixes to apply, and approved fixes are applied with the handbook updated.

## Output

- The review report in the chat.
- Only with the user's approval: edits to the affected documents, and `docs/reviews/<YYYY-MM-DD>-review.md` if they asked to save it.
