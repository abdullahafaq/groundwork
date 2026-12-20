---
name: groundwork
description: Use when someone wants to start a software project the professional way, turn an idea into a plan before coding, says "set this up properly", or wants to resume an unfinished groundwork run. Interviews the user one question at a time, then runs up to seven phases (brief, design, stack, security, infra, scaffold, plan) that write a PRD, design, architecture with ADRs, threat model, infra plan, a healthy repo skeleton with a short AGENTS.md, and a roadmap of small prompt-shaped tasks. Offers three depths (Quick, Standard, Full) and two modes (Guided, Express). Never writes feature code and never commits.
license: MIT
---

# groundwork

Run a project's "day zero" like a senior engineer, and teach as you go. The user ends with a plan in `docs/`, a repo that installs, lints, tests and builds, a short `AGENTS.md` that keeps later AI sessions on the plan, and the exact prompt for the first task. The user may be a complete beginner: they must never get stuck or feel lost.

## Rules

- **Never write application feature code.** Stop at a runnable skeleton plus a plan.
- **One question per message,** with a recommended default and 2 or 3 options. Follow `references/interview-guide.md` for the format, depth, modes, the approval gate and tone.
- **Ask first** before `git init`, installing packages, running a generator, creating GitHub issues or milestones with `gh`, and overwriting any existing file. Express mode does not skip these.
- **Never commit or push.** Never write a real secret into a file or repeat one back.
- **Write in the user's language and plain words.** A smart first-year student must follow every document.
- Tool differences, once: call a phase skill by name if your agent can, otherwise read `../groundwork-<phase>/SKILL.md` (the sibling folder) and follow it. Turn plan mode off, because this run writes files. Claude Code reads `CLAUDE.md`; most other agents read `AGENTS.md`.

## Step 1: Look at the folder

Inspect before you speak. Take the first case that matches.

1. **`docs/HANDBOOK.md` exists: resume.** Read it, restore Depth, Mode and Explain level, find the first phase that is not Approved or Skipped. Say in two lines what is done and next, then ask: "Pick up at phase N (Name)? A) Yes (recommended) B) Redo an earlier phase C) Review everything first". C runs the groundwork-review skill.
2. **Existing code, no handbook.** Read the README and the package manifest, summarise in three lines, and say groundwork will document and plan around it without overwriting files. If planning docs already exist, offer groundwork-review first.
3. **`SPEC.md` from specstarter exists.** Tell the user the brief will import it instead of re-asking.
4. **Empty folder.** Go to Step 2.

## Step 2: Opening questions (one per message)

1. "In a sentence or two, what are you building and who is it for?" Give one example answer, no options. Skip if `SPEC.md` answers it.
2. **Setup.** "How should I run this? A) Standard, Guided, Beginner (recommended: about 30 minutes, I stop after each phase and explain each term) B) Quick, Express, Beginner (about 10 minutes, best for a first or weekend project) C) Customise: I ask depth, mode and explain level one at a time." A and B fill all three settings. For C ask these in turn, each with a default:
   - **Depth:** Standard (about 30 minutes) suits an app going to real users. Quick (about 10 minutes: a short PRD, the stack decision, AGENTS.md and a roadmap) suits a first, weekend or throwaway project. Full (about an hour, every phase) suits real data or money.
   - **Mode:** Guided (recommended) stops after each phase for approval. Express assumes sensible defaults, asks only what it must, and shows everything at the end. **Explain level:** Beginner (recommended) explains each term; Experienced is short.

Then say the plan in four lines or fewer: which phases will run, that each writes one document, and that they can stop and resume by running groundwork again in this folder (starting a fresh session before Scaffold keeps output sharper; the handbook carries everything over).

## Step 3: Create the handbook

Copy `assets/HANDBOOK.md` to `docs/HANDBOOK.md`. Fill project name, Depth, Mode, Explain level, dates and the user's own sentence as the summary. Set every phase the chosen depth skips to Skipped with the note "Not in <depth>". Keep phase names and status words exactly as in the template.

## Step 4: Run the phases

| # | Phase | Skill | Writes | Quick | Standard | Full |
|---|---|---|---|---|---|---|
| 1 | Brief | groundwork-brief | `docs/product/PRD.md` | lite | yes | yes |
| 2 | Design | groundwork-design | `docs/design/DESIGN.md` | skip | yes | yes |
| 3 | Stack | groundwork-stack | `docs/architecture/ARCHITECTURE.md`, `adr/` | ADR only | yes | yes |
| 4 | Security | groundwork-security | `docs/security/THREAT-MODEL.md` | skip | yes | yes |
| 5 | Infra | groundwork-infra | `docs/infra/INFRA.md` | skip | skip | yes |
| 6 | Scaffold | groundwork-scaffold | repo files, `AGENTS.md`, `CLAUDE.md` | minimum | yes | yes |
| 7 | Plan | groundwork-plan | `docs/roadmap/ROADMAP.md` | yes | yes | yes |

For each phase from the first one not Approved or Skipped:

1. Say which phase it is in one line ("Phase 2 of 7: Design").
2. Run the skill. It reads the earlier documents and writes its own. Tell it the depth, mode and explain level.
3. **Guided:** the skill shows the approval gate. Record the answer in the handbook (Approved, or Skipped with a reason and what is lost).
4. **Express:** no gate, no stop. The phase stays Draft. After the last phase show one combined summary with every assumption and ask: approve all, change something, or walk through phase by phase. Then set statuses.

After every phase update the handbook's Key decisions, Assumptions to check, Open questions and change log. When the user changes an earlier decision, update every affected document, add a superseding ADR if architecture changed, set changed documents back to Draft and say which ones changed. Details in `references/run-guide.md`.

## Step 5: Finish

1. Run the groundwork-review skill in quick mode (consistency only). Report High findings and offer to fix them.
2. Confirm the commands in `AGENTS.md` work, or say which were not run and why.
3. Mention once that when the code has a few folders, the groundwork-map skill adds folder cards for agents.
4. Send the closing message from `references/run-guide.md`: the file tree, the first task, and this prompt:

```text
Read AGENTS.md, then do task M0.1 from docs/roadmap/ROADMAP.md.
```

## Done when

- [ ] `docs/HANDBOOK.md` exists, every phase is Approved or Skipped, and session settings are filled in.
- [ ] Every document for a phase that ran exists and has no placeholders.
- [ ] No unresolved High finding from the quick review.
- [ ] The user has the first task and the exact prompt. No feature code, commit, push or secret was written.

## References

- `references/interview-guide.md`: question format, depth, modes, explain levels, approval gate.
- `references/run-guide.md`: never-get-stuck table, consistency rules, closing message.
- `references/glossary.md`: plain-English definitions to point Beginners at.
- `assets/HANDBOOK.md`: the handbook template.
