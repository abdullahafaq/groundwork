# How it works

groundwork is a set of skills: Markdown files that tell your coding agent how to run a project's "day zero" the way a senior engineer would. There's no server, no account and no code of its own running in your project. Your agent reads the skill, asks you questions, and writes documents from the templates in this repo.

This page walks through a full run of `/groundwork`.

## 1. It looks at your folder first

Before it says anything, groundwork checks where you are and picks the first case that matches:

| What it finds | What it does |
| --- | --- |
| `docs/HANDBOOK.md` exists | **Resumes.** Reads the handbook, restores your settings, tells you what's done and what's next, and offers to pick up at the first phase that isn't approved or skipped. |
| An existing codebase, no handbook | **Works around it.** Reads your README and package manifest, sums up what's there, and promises not to overwrite your files without asking. If you already have planning docs, it offers a review first. |
| An empty or nearly empty folder | **Starts fresh.** |

## 2. Opening questions

Asked one at a time. After the first question there is one setup question with a recommended answer: **Standard, Guided, Beginner**, or **Quick, Express, Beginner**, or **Customise**. Choose Customise to get the three questions below.

1. **"In a sentence or two, what are you building and who is it for?"** Answer in your own words. There's an example to copy the shape of.
2. **How deep should it go?** Quick suits a first or weekend project. Standard suits an app going to real users.
   - **Standard** (default): about 30 minutes. Brief, Design, Stack, Security, Scaffold and Plan.
   - **Quick**: about 10 minutes. A short PRD, the stack decision, `AGENTS.md` and a roadmap.
   - **Full**: about an hour. Every phase, including infra.
3. **How do you want to work?**
   - **Guided** (default): it stops after each phase so you can approve or change the result.
   - **Express**: it makes sensible assumptions, asks only questions it really can't answer for you, and shows you everything at the end. Every guess is listed under "Assumptions to check" so nothing is hidden.
4. **How much should it explain?**
   - **Beginner** (default): every term is explained the first time it comes up, and each step starts with one sentence on why it matters.
   - **Experienced**: short and to the point. Explanations only if you ask.

If a [specstarter](https://abdullahafaq.github.io/specstarter/) `SPEC.md` exists in the folder, the brief phase imports it instead of asking the same questions again. Starting a fresh session before the scaffold phase keeps the output sharper: run `/groundwork` again and it resumes from `docs/HANDBOOK.md`.

Then it creates `docs/HANDBOOK.md`, which holds your settings and the status of every phase.

## Depth and mode

Three choices shape every run: depth, mode and explain level. They are stored in `docs/HANDBOOK.md`.

| Depth | What it produces |
| --- | --- |
| **Quick** (about 10 minutes) | A short PRD, a stack decision record, the repo skeleton with `AGENTS.md`, and a roadmap. Design, Security and Infra are skipped, but the security rules still go into `AGENTS.md` and CI. |
| **Standard** (about 30 minutes) | Brief, Design, Stack, Security, Scaffold and Plan. Infra is skipped, and spend caps and backups become roadmap tasks. |
| **Full** | Every phase in full. |

| Mode | What it does |
| --- | --- |
| **Guided** | Stops for approval after each phase. |
| **Express** | Keeps going and lists every assumption. |

## 3. The seven phases

<p align="center">
  <img src="../assets/groundwork-flow.svg" width="100%" alt="The seven phases in order: Brief, Design, Stack, Security, Infra, Scaffold and Plan, each writing one document, followed by task M0.1 of the roadmap.">
</p>

| # | Phase | Reads | Writes | The big question |
| --- | --- | --- | --- | --- |
| 1 | Brief | your answers | `docs/product/PRD.md` | What are we building, for whom, and what's *not* in v1? |
| 2 | Design | PRD | `docs/design/DESIGN.md` | What does someone actually do, screen by screen, and what data does that need? |
| 3 | Stack | PRD, design | `docs/architecture/ARCHITECTURE.md`, ADRs in `docs/architecture/adr/` | Which boring, proven tools, and why? |
| 4 | Security | PRD, design, architecture | `docs/security/THREAT-MODEL.md` | What could go wrong, and what stops each thing? |
| 5 | Infra | everything so far | `docs/infra/INFRA.md` | Where does it run, how does it get there, and what will it cost? |
| 6 | Scaffold | everything so far | repo files, `AGENTS.md`, `CLAUDE.md` | Can someone clone this and have it install, lint, test and build? |
| 7 | Plan | everything | `docs/roadmap/ROADMAP.md` | What are the milestones, and what is task M0.1? |

Each phase follows the same pattern: read the earlier documents, ask only what they don't already answer, fill in the template, then stop at the approval gate. The questions always come with a recommended default and two or three options, so you can answer with one letter or just say "default".

Roadmap tasks are shaped like prompts: Goal, Context, Constraints and Done when. Each runs in one session, for example "Read AGENTS.md, then do task M0.1 from docs/roadmap/ROADMAP.md".

Every phase is also a skill you can run on its own. See [Skills](SKILLS.md).

## 4. Approval gates

In Guided mode, every phase ends with a five-line summary, the file path, and one question: **approve, change something, or skip?**

- **Approve** marks the phase Approved in the handbook and moves on.
- **Change** makes the change, shows you only what changed, and asks again.
- **Skip** asks for a one-line reason, marks the phase Skipped, and tells you plainly what later phases lose (skip Security and the scaffold only gets the baseline rules, not ones tailored to your app).

In Express mode there are no stops. At the end you get one combined summary with every assumption listed, and you can approve it all, change something, or walk through it phase by phase.

## 5. It keeps the documents consistent

Real projects fall apart when the documents disagree with each other. Each phase reads everything before it, and the orchestrator checks that:

- every must-have story in the PRD shows up in a design flow;
- the stack in `ARCHITECTURE.md` is exactly what the scaffold installs and what `AGENTS.md` lists;
- every entity in the design has access rules in the threat model, and every threat has a fix that lands in the scaffold, the infra plan or a roadmap task;
- every roadmap task points back to a PRD story or a named setup need.

If you change your mind about an earlier decision, every affected document is updated, changed documents go back to Draft, and if it's an architecture change a new ADR records it (the old one is marked "Superseded").

## 6. Stopping and resuming

`docs/HANDBOOK.md` is the memory. It holds your project summary, your settings, a status for every phase (Not started, Draft, Approved or Skipped), key decisions, assumptions to check, open questions and a change log. Close the chat whenever you like. Next time, run `/groundwork` in the same folder and it picks up from the handbook.

## 7. What it asks before doing

groundwork only writes files in your project folder. It asks first before anything that reaches outside it or is hard to undo:

- running an installer or project generator (like `npm create vite@latest`);
- running `git init`;
- creating GitHub issues or a milestone with `gh`;
- overwriting a file that already exists.

And it never commits, never pushes, never writes a real secret into a file, and never writes your app's feature code.

## 8. How it finishes

After the last phase it runs a quick consistency review (the same checks as [`/groundwork-review`](SKILLS.md#groundwork-review), consistency only) and offers to fix anything serious. It confirms the commands in `AGENTS.md` work, or says exactly which ones it couldn't run and why. Then it shows you:

- a tree of everything it created;
- the first task from `docs/roadmap/ROADMAP.md`;
- the exact prompt to start it:

```
Read AGENTS.md, then do task M0.1 from docs/roadmap/ROADMAP.md.
```

## Why AGENTS.md matters

The scaffold phase writes an `AGENTS.md` at the root of your project. It's a plain-language rulebook for any AI agent working in the repo: read the handbook first, here's the stack, here are the commands, here are the conventions, here are the security rules that are not up for debate (never hardcode secrets, access rules on every table, and so on), and here's what "done" means for a task.

`CLAUDE.md` contains `@AGENTS.md`, which makes Claude Code load the same rules. Codex, Copilot, Gemini CLI, Grok Build and many other agents read `AGENTS.md` directly. That's how the plan survives past day zero: every new session starts by reading the rules instead of guessing.

## Design principles

- **Self-contained skills.** Each folder under `skills/` holds its own `SKILL.md`, `references/` and `assets/`, and uses relative paths only. Copy one skill anywhere and it still works.
- **Agent-neutral.** No skill depends on one agent's variables or commands. Packaging for each agent lives in manifest files at the repo root. See [Install](INSTALL.md).
- **One source of truth.** Shared material (templates, stack defaults, the security baseline, the glossary and interview guide) lives once in `shared/`. `scripts/sync-skills.mjs` copies it into each skill, and CI fails if the copies drift.
- **Ask, then write.** One question at a time with a default, and a stop before anything outward-facing.
- **Small, checkable output.** Roadmap tasks end in a "Done when" you can verify.

## Where the content comes from

Skills fill in templates and lean on shared reference files. The sources are in `shared/`, and the sync script copies what each skill needs into its own `references/` and `assets/`. Edit `shared/`, run `npm run sync`, and commit both. See [Customising](CUSTOMISING.md).
