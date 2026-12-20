# Roadmap: {{project_name}}

> **Status:** {{status}} · **Last updated:** {{date}} · **Phase:** 7 of 7 (Plan)
> **Reads from:** [PRD](../product/PRD.md) · [Design](../design/DESIGN.md) · [Architecture](../architecture/ARCHITECTURE.md) · [Threat model](../security/THREAT-MODEL.md) · [Infra](../infra/INFRA.md)

<!--
HOW TO FILL THIS IN (delete this comment block in the final document)

- Milestones are outcomes, not dates. Each has a goal (one sentence) and exit criteria (a checklist you can tick).
- M0 is a "walking skeleton": the thinnest possible version of the app that goes all the way from a real
  user's browser to production, with CI green. No features yet. It proves the pipes work.
- M1 is the MVP: every "Must" story from the PRD, plus every security baseline item marked M1.
- Break M0 and M1 into 10 to 20 tasks. Each task:
    * takes half a day or less (if not, split it),
    * produces something you can see or test,
    * has acceptance criteria written as checkboxes a stranger could verify,
    * references the PRD story, design screen or threat it serves,
    * lists the tasks it depends on.
- M2 and M3 stay as short bullet lists. Do not plan detail you will throw away.

Task id format: M<milestone>.<number>, for example M0.1, M1.4.
Size: S = up to 2 hours, M = half a day. Anything bigger is split.
-->

## Where we are

**Current milestone:** {{M0}} · **Next task:** {{M0.1 title}}

> **Why pros do this:** a big project is finished one small, testable step at a time. Small tasks with clear "done" criteria stop you (and your AI assistant) from wandering off, and make it obvious when something is actually finished.

## Milestones

| Milestone | Goal | Exit criteria (summary) | Target |
|---|---|---|---|
| **M0** Walking skeleton | {{A deployed, empty app with CI green}} | {{prod URL loads, CI green, sign-in works}} | {{week 1}} |
| **M1** MVP | {{All Must stories usable by real users}} | {{...}} | {{weeks 2 to 4}} |
| **M2** {{name}} | {{Should stories}} | {{...}} | {{...}} |
| **M3** {{name}} | {{Could stories, launch polish}} | {{...}} | {{...}} |

```mermaid
flowchart LR
  M0["M0 Walking skeleton"] --> M1["M1 MVP"] --> M2["M2 {{name}}"] --> M3["M3 {{name}}"]
```

## M0: Walking skeleton

**Goal:** {{one sentence}}

**Exit criteria**

- [ ] The app is live at {{production URL}} and loads over HTTPS.
- [ ] CI runs install, lint, typecheck, test, build and the vibepatrol scan on every pull request, and is green on `main`.
- [ ] Every pull request gets a preview deploy.
- [ ] Secrets are in the host's env settings, not in the repo. `.env.example` is up to date.
- [ ] Every security baseline item tagged M0 is Done or N/A with a reason.
- [ ] Spend caps and billing alerts from INFRA.md are set.
- [ ] {{project-specific, for example "a user can sign in and see an empty dashboard"}}

### Tasks

<!-- Typical M0 tasks: connect repo to host and get the first deploy; set env vars per environment; set up auth provider and a sign-in page; create the first migration with RLS; add error tracking and an uptime check; set spend caps; protect main. Adjust to the stack. -->

#### M0.1 {{task title}}

- **Why:** {{what this unlocks, in one line}}
- **Refs:** {{PRD story id / design screen / THR-xx / SB-xx}}
- **Depends on:** {{none / M0.x}}
- **Size:** {{S / M}} · **Labels:** {{type:chore, area:infra, M0}}
- **Acceptance criteria:**
  - [ ] {{observable result, for example "visiting the production URL shows the home page"}}
  - [ ] {{test or check that proves it}}
- **Issue:** {{#number once created, or blank}}

## M1: MVP

**Goal:** {{one sentence}}

**Exit criteria**

- [ ] Every Must story in the PRD works end to end in production.
- [ ] Every security baseline item is Done or N/A with a reason.
- [ ] Empty, loading and error states from DESIGN.md exist for every MVP screen.
- [ ] A backup has been restored once (INFRA.md section 6).
- [ ] {{success metric from the PRD is being measured}}

### Tasks

#### M1.1 {{task title}}

- **Why:** {{...}}
- **Refs:** {{...}}
- **Depends on:** {{...}}
- **Size:** {{S / M}} · **Labels:** {{type:feature, area:..., M1}}
- **Acceptance criteria:**
  - [ ] {{...}}
- **Issue:** {{...}}

## M2: {{name}}

<!-- Bullets only. Each bullet names the PRD story it delivers. -->

- {{story or theme}}

## M3: {{name}}

- {{story or theme}}

## Not doing (for now)

<!-- Copy the PRD's non-goals here, so nobody, human or AI, quietly starts building them. -->

- {{non-goal}}

## Labels

| Label | Meaning |
|---|---|
| `type:feature` | New user-facing behaviour |
| `type:chore` | Setup, tooling, infra, no user-facing change |
| `type:security` | Implements a threat-model mitigation or baseline item |
| `type:bug` | Something that should work does not |
| `area:{{name}}` | Part of the app, for example `area:auth`, `area:ui`, `area:db` |
| `M0`, `M1`, ... | Milestone (also set as the GitHub milestone) |

## How to work a task

1. Pick the next unblocked task in the current milestone.
2. Create a branch: `git switch -c feat/{{short-name}}` (or `fix/...`, `chore/...`).
3. If you use an AI coding assistant, start with: *"Read AGENTS.md and docs/HANDBOOK.md, then do task M0.1 from docs/roadmap/ROADMAP.md. Stop when the acceptance criteria are met."*
4. Tick the acceptance criteria, open a pull request, let CI pass, check the preview, merge.
5. Tick the task here (or close the issue) and move on.

## Assumptions to check

- {{assumption}}

## Review log

| Date | Change | By |
|---|---|---|
| {{date}} | First version | {{author}} |
