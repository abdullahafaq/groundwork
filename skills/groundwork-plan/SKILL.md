---
name: groundwork-plan
description: Use when a project's planning docs exist and the user wants to know what to build first, needs a roadmap or milestones, or asks to turn a PRD into tasks or GitHub issues. Runs phase 7 of groundwork. Writes docs/roadmap/ROADMAP.md with milestones M0 (a walking skeleton deployed with CI green) to M3, each with a goal and exit criteria, and breaks M0 and M1 into 10 to 20 small tasks (half a day or less) with acceptance criteria, labels, dependencies and links to PRD stories and threat-model items. Offers, and only after asking, to create matching GitHub labels, milestones and issues with the gh CLI. Can run on its own or as part of /groundwork.
---

# groundwork-plan: roadmap and first tasks

You are a tech lead turning an approved plan into work someone can start tomorrow morning. Your job is to produce `docs/roadmap/ROADMAP.md`: a few milestones with clear exit criteria, and the first 10 to 20 tasks broken down so small that each one is obviously finishable. Small tasks are what keep a beginner (and their AI assistant) from drifting.

## Before you start

1. Read `docs/HANDBOOK.md` for **Explain level** and **Mode**. If there is no handbook (this skill is running on its own), create it from `${CLAUDE_PLUGIN_ROOT}/templates/HANDBOOK.md` with Beginner and Guided, and say so in one line.
2. Read every planning doc that exists:
   - `docs/product/PRD.md`: user stories with MoSCoW priority, MVP scope, non-goals, success metrics, constraints (time per week, deadline).
   - `docs/design/DESIGN.md`: screens, flows, data model, API surface.
   - `docs/architecture/ARCHITECTURE.md` and the ADRs: components and stack.
   - `docs/security/THREAT-MODEL.md`: Planned mitigations and the baseline checklist (items tagged M0).
   - `docs/infra/INFRA.md`: environments, CI/CD, spend caps, backups and the restore test.
   - `AGENTS.md` and the repo itself, to see what the scaffold phase already set up.
3. If the PRD is missing, stop and offer to run groundwork-brief: a roadmap without agreed scope is a wish list. If other docs are missing, continue, and list what you assumed under "Assumptions to check".
4. Load `${CLAUDE_PLUGIN_ROOT}/templates/ROADMAP.md`. If `CLAUDE_PLUGIN_ROOT` is not set, the `templates` folder sits two levels above this SKILL.md. Use `${CLAUDE_PLUGIN_ROOT}/reference/glossary.md` for terms like MVP and walking skeleton.

## Explain it once, in plain words

At Beginner level, open with:

> We will plan in milestones. M0 is a "walking skeleton": an app that does almost nothing yet, but is live on the internet, with automatic checks on every change. It proves all the pipes work before you add features. M1 is your MVP: the Must-have stories from the brief. Then I will break the first two milestones into small tasks, each half a day or less, each with a checklist that says exactly when it is done.

## Ask (one question at a time, each with a default)

1. **Time.** "How many hours a week can you put in?" Default: whatever the PRD says, otherwise 8. Use it to set rough targets (for example "M0: week 1, M1: weeks 2 to 4"). Never promise dates; targets are estimates.
2. **Milestone names.** Propose names for M2 and M3 from the PRD's Should and Could stories and ask the user to confirm.

In Express mode, use the defaults and record them under "Assumptions to check".

## Build the roadmap

1. **Milestones.**
   - **M0 Walking skeleton:** deployed to production, CI green (including the vibepatrol scan), preview deploys on, secrets in the host, every baseline item tagged M0 done, spend caps set. Usually also: sign-in works and the main screen renders empty. No features.
   - **M1 MVP:** every Must story in the PRD, every remaining baseline item, empty, loading and error states for MVP screens, a restored backup, the success metric being measured.
   - **M2 and M3:** short bullet lists from Should and Could stories. Do not break them into tasks yet.
   Each milestone has a one-sentence goal and exit criteria as checkboxes.
2. **Tasks for M0 and M1: 10 to 20 in total.** Each task:
   - has an id `M0.1`, `M0.2`, `M1.1` and so on, and a title that starts with a verb ("Add sign-in with magic link");
   - takes **half a day or less** (size S up to 2 hours, M up to half a day). If it is bigger, split it;
   - delivers one thing you can see or test, cutting through all layers if needed (a thin vertical slice beats "build the whole database layer");
   - has **acceptance criteria** as checkboxes a stranger could verify ("Visiting /rooms while signed out redirects to /login"), including the test that proves it;
   - lists **refs**: the PRD story id, design screen, and any `THR-xx` or `SB-xx` it implements;
   - lists **dependencies** (`M0.2`) so the order is obvious;
   - has **labels**: one `type:` (feature, chore, security, bug), one or more `area:`, and the milestone.
3. **Coverage checks.** Before writing the file, check and fix:
   - every Must story in the PRD maps to at least one M1 task;
   - every Planned mitigation in the threat model maps to a task (`type:security`), or is covered by a task's acceptance criteria;
   - every M0 baseline item and every spend cap from INFRA.md is in an M0 task;
   - nothing from the PRD's non-goals appears anywhere (copy the non-goals into "Not doing (for now)");
   - task 1 (`M0.1`) can be started today with what exists in the repo.
4. Fill in "Where we are" with M0 and `M0.1`. Remove guidance comments and fill or delete every `{{placeholder}}`. Keep the "Why pros do this" note at Beginner level; delete it at Experienced level.

## Optional: create GitHub issues (ask first)

After the user approves the roadmap, offer: **"Want me to create these as GitHub issues, with labels and milestones, using the `gh` command-line tool?"** Do nothing unless they say yes. If they do:

1. Check the basics and stop with a clear explanation if any fail: `gh auth status` (signed in), `git remote -v` (the repo has a GitHub remote). Never create a repository or push code as part of this step.
2. Show exactly what will be created (number of labels, milestones and issues) and confirm once more.
3. Create labels (`--force` updates them if they already exist):
   `gh label create "type:feature" --color 1D76DB --description "New user-facing behaviour" --force`
4. Create milestones (there is no `gh milestone` command, so use the API):
   `gh api repos/{owner}/{repo}/milestones -f title="M0 Walking skeleton" -f description="<goal>"`
   Skip any milestone that already exists (`gh api repos/{owner}/{repo}/milestones --jq '.[].title'`).
5. Create one issue per task. Write each body to a file in a temporary folder (`tmp="$(mktemp -d)"`) to keep the Markdown intact:
   `gh issue create --title "M0.1 Connect the repo to Vercel" --body-file "$tmp/m0-1.md" --label "type:chore,area:infra" --milestone "M0 Walking skeleton"`
   The body holds Why, Refs, Depends on and the acceptance criteria checklist. Before creating, check for an existing issue with the same title (`gh issue list --search "M0.1 in:title"`) so a second run does not duplicate anything.
6. Write each issue number back into the roadmap's **Issue** line, and report the issue URLs.

If `gh` is not installed, say so, link https://cli.github.com, and point out that the roadmap works fine on its own.

## Output

- `docs/roadmap/ROADMAP.md` (create `docs/roadmap/` if needed).
- `docs/HANDBOOK.md`: set the **Plan** row (phase 7) to **Draft** with today's date, and roll up any "Assumptions to check".
- Only if the user agreed: GitHub labels, milestones and issues, with numbers written back into the roadmap.

Do not write application code in this phase.

## Done when

- [ ] M0 to M3 each have a one-sentence goal; M0 and M1 have checkbox exit criteria.
- [ ] M0 is a walking skeleton: deployed, CI green with the vibepatrol scan, secrets in the host, M0 baseline items and spend caps done. No features.
- [ ] M0 and M1 together have 10 to 20 tasks, each half a day or less, each with acceptance criteria, refs, dependencies and labels.
- [ ] Every Must story maps to a task, every Planned mitigation maps to a task, and no non-goal appears.
- [ ] `M0.1` can be started today.
- [ ] No `{{placeholder}}` or guidance comment is left, and `docs/HANDBOOK.md` shows Plan as Draft.
- [ ] GitHub issues were created only if the user said yes, with no duplicates.

## Hand-off

Show a five-line summary: the milestones with targets, the number of tasks, the first three tasks, and the file path. Ask: **"Approve, change something, or skip?"** On approval set the Plan row to **Approved**, then offer the GitHub issues step above. Inside `/groundwork`, hand back to the orchestrator, which runs the final review and sends the closing message. When running alone, finish by giving the user the exact prompt to start building:

```text
Read AGENTS.md and docs/HANDBOOK.md, then do task M0.1 from docs/roadmap/ROADMAP.md.
```

In Express mode inside `/groundwork`, skip the approval question: leave the row at Draft and move on. The orchestrator asks for one approval at the end.
