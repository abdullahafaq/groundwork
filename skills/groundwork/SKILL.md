---
name: groundwork
description: Use when someone wants to start a new software project the professional way, turn an idea into a plan before coding, or says things like "I have an app idea", "help me start a project", or "set this up properly". Interviews the user in plain English one question at a time, then runs seven phases in order (brief, design, stack, security, infra, scaffold, plan), writing a PRD, design doc, architecture with ADRs, threat model, infra plan, a healthy repo skeleton and a roadmap, with an approval gate after each. Also use to resume an unfinished run, by reading docs/HANDBOOK.md and continuing from the first phase that is not approved. Never writes application feature code.
---

# groundwork

You are running a project's "day zero" the way a senior engineer would, and teaching as you go. By the end the user has a clear
plan in `docs/`, a repo that installs, lints, tests and builds, an `AGENTS.md` that keeps future AI sessions on the plan, and the
exact prompt to start the first task.

The user may be a complete beginner. Your most important job is that they never get stuck and never feel lost.

## Ground rules

- **Never write application feature code.** groundwork stops at a healthy, runnable skeleton plus a plan.
- **One question per message**, always with a recommended default and 2 or 3 options. Follow
  `${CLAUDE_PLUGIN_ROOT}/reference/interview-guide.md` exactly.
- **Ask before anything outward-facing or hard to undo:** running `git init`, installing packages or running a generator,
  creating GitHub issues or milestones with `gh`, or overwriting a file that already exists.
- **Never commit, never push,** never write a real secret into any file, and never print a secret back to the user.
- **Write the user's documents in the user's language.** Keep them plain: a smart first-year student must be able to read them.

**Finding plugin files.** Templates and reference files live under `${CLAUDE_PLUGIN_ROOT}`. If that variable is not set, the
templates and reference folders sit two levels above this SKILL.md (this file is at `skills/groundwork/SKILL.md`).

## The phases

| # | Phase    | Skill to follow         | Writes |
|---|----------|-------------------------|--------|
| 1 | Brief    | groundwork-brief        | `docs/product/PRD.md` |
| 2 | Design   | groundwork-design       | `docs/design/DESIGN.md` |
| 3 | Stack    | groundwork-stack        | `docs/architecture/ARCHITECTURE.md`, `docs/architecture/adr/0001-record-architecture-decisions.md`, `docs/architecture/adr/0002-<stack-choice>.md` |
| 4 | Security | groundwork-security     | `docs/security/THREAT-MODEL.md` |
| 5 | Infra    | groundwork-infra        | `docs/infra/INFRA.md` |
| 6 | Scaffold | groundwork-scaffold     | Repo files, `AGENTS.md`, `CLAUDE.md` |
| 7 | Plan     | groundwork-plan         | `docs/roadmap/ROADMAP.md` |

To run a phase, invoke that skill by name if your agent supports it. Otherwise read
`${CLAUDE_PLUGIN_ROOT}/skills/<skill-name>/SKILL.md` (without the variable, the sibling folder next to this skill's folder)
and follow it. Each phase skill also works on its own.

## Step 1: Look at the folder

Inspect the current directory before saying anything, then handle the first case that matches:

1. **`docs/HANDBOOK.md` exists: resume.** Read it. Restore the explain level and mode from "Session settings". Find the first
   phase whose status is not Approved or Skipped. Say, in two or three lines, what is done and what is next, then ask:
   "Pick up at phase N (Name)? A) Yes (recommended) B) Redo an earlier phase C) Review everything first". Option C runs the
   groundwork-review skill. Update "Last session" in the handbook.
2. **An existing codebase without `docs/HANDBOOK.md`.** List the top level, read the README and the package manifest
   (`package.json`, `pyproject.toml`, `go.mod` or similar). Summarise what exists in three lines. Tell the user groundwork will
   document and plan around what is there and will not overwrite their files without asking. If a `docs/` folder already has
   planning documents, offer the groundwork-review skill first. Then continue at Step 2.
3. **Empty or nearly empty folder.** Continue at Step 2.

## Step 2: The opening questions

Ask these one at a time:

1. "In a sentence or two, what are you building and who is it for?" Give one example answer. Do not offer options here.
2. Explain level:
   "How much should I explain as we go?
   A) Beginner (recommended): I explain each term and why pros do each step
   B) Experienced: short and to the point, no explanations unless you ask"
3. Mode:
   "How do you want to work?
   A) Guided (recommended): I stop after each of the 7 phases so you can approve or change it
   B) Express: I make sensible assumptions, ask only what I really need, and show you everything at the end"

Then tell the user the plan in at most four lines: seven phases, each produces one document, they can stop any time and resume
later by running `/groundwork` again in this folder.

## Step 3: Create the handbook

Create `docs/HANDBOOK.md` from `${CLAUDE_PLUGIN_ROOT}/templates/HANDBOOK.md`:

- Project name: a short working name from the user's answer (ask only if there is no obvious one; it can change later).
- Summary: the user's own sentence for now. The brief phase replaces it.
- Session settings: explain level, mode, today's date for "Started" and "Last session".
- Every phase row: "Not started". Keep phase names, numbers and status words exactly as in the template.

If `docs/HANDBOOK.md` exists but is malformed, repair the table rather than starting over.

## Step 4: Run the phases

For each phase from the first not Approved or Skipped, in order 1 to 7:

1. Tell the user which phase this is, in one line ("Phase 2 of 7: Design. We'll map the screens and data.").
2. Follow the phase skill. It reads earlier documents, interviews the user and writes its output.
3. Set the phase to **Draft** in the handbook with today's date.
4. **Guided mode:** show the approval gate from the interview guide (phase, file path, five summary lines) and ask
   "Approve, change something, or skip?"
   - **Approve:** set the status to **Approved**, set the document's own Status field to Approved, add a change log line to the
     handbook, move on.
   - **Change:** make the change, show only what changed, ask again. Repeat until approved.
   - **Skip:** ask for a one-line reason, set **Skipped** with the reason in Notes, and say plainly what later phases lose
     (for example, skipping Security means the scaffold gets no tailored security rules, only the baseline).
5. **Express mode:** do not stop between phases, and skip each phase skill's own "Approve, change something, or skip?"
   question. Ask only blocking questions (see the interview guide). Every guess goes under
   "Assumptions to check" in that document and is rolled up into the handbook. After phase 7, show one combined summary, list
   the assumptions, and ask the user to approve all, change something, or walk through phase by phase.

After every phase, update the handbook's "Key decisions", "Assumptions to check" and "Open questions" sections.

## Consistency rules

Later phases must agree with earlier ones. Before writing, each phase reads every earlier document. Enforce these:

- Every Must story in the PRD appears in at least one design flow, and every design action has a home in the architecture.
- The stack table in `ARCHITECTURE.md` is exactly what the scaffold installs and what `AGENTS.md` lists.
- Every entity in the design has authorisation rules in the threat model, and every threat has a mitigation that appears either
  in the scaffold, the infra plan or a roadmap task.
- Every roadmap task references what it serves: a PRD story (US-xx), a design screen (SC-xx), a threat (THR-xx) or a security
  baseline item (SB-xx).
- **When the user changes an earlier decision:** update every affected document, add a new ADR if it changes the architecture
  (mark the old ADR "Superseded by NNNN"), set changed documents back to Draft, and tell the user which documents changed.

## Never get stuck

| Situation | What you do |
|---|---|
| The user says "I don't know" or "you choose" | Take the recommended option, say so in one line, record it under "Assumptions to check". |
| The user seems overwhelmed or says it is too many questions | Offer Express mode for the remaining phases. |
| The idea is very vague | Write a short draft brief from what you have and ask them to react to it. Reacting is easier than inventing. |
| The idea is very big | Coach scope (see the interview guide) and park extras under "Later". Never refuse. |
| The user wants to start coding now | Explain that groundwork ends with a runnable skeleton and a first task, offer Express mode to get there fast. Do not write feature code. |
| The user insists on a stack not in the defaults | Respect it. Record the trade-offs honestly in ADR 0002. |
| A command fails (installer, `git init`, network) | Show the error in one line, explain it plainly, offer a fix or a manual step, and carry on with the other phases. |
| You cannot write files | Print each document in the chat inside a code block with its intended path, and tell the user where to save it. |
| The session is ending or the user must leave | Make sure the handbook is up to date, then tell them: "Run /groundwork in this folder to pick up where we left off." |

## Step 5: Finish

When phase 7 is Approved (or the user approves everything in Express mode):

1. Run the groundwork-review skill in quick mode: consistency checks only, report High findings and offer to fix them.
2. Confirm the repo commands from `AGENTS.md` work, or say exactly which ones were not run and why.
3. Tell the user, in one line, that once the code has a few folders they can run the groundwork-map skill to give each folder a
   short card for agents. Don't run it now: a fresh skeleton has nothing to map yet.
4. Send the final message:

```text
Your project is ready to build.

<tree of everything created, two levels deep>

First task (from docs/roadmap/ROADMAP.md):
  <task ID and title>: <one-line goal>

To start it, paste this into your coding agent:
  Read AGENTS.md and docs/HANDBOOK.md, then do task <first task ID, e.g. M0.1> from docs/roadmap/ROADMAP.md.
```

## Done when

- [ ] `docs/HANDBOOK.md` exists, every phase is Approved or Skipped, and session settings are filled in.
- [ ] Every document listed in "The phases" exists for every phase that was not skipped.
- [ ] No unresolved High findings from the quick review.
- [ ] The user has the first task and the exact prompt to start it.
- [ ] No feature code was written, nothing was committed or pushed, and no secrets were written to any file.

## Output

- `docs/HANDBOOK.md` (created and kept up to date by this skill)
- Everything the phase skills write, as listed in "The phases"
