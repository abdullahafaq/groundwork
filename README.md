<p align="center">
  <img src="assets/groundwork-logo.svg" width="440" alt="groundwork">
</p>

<p align="center">
  <strong>Start any software project the way a senior engineer would.</strong><br>
  Ten Agent Skills that turn an idea into a brief, a design, a stack decision, a threat model, an infra plan, a roadmap of prompt-sized tasks and a healthy repo. Installs in Claude Code, Codex, Copilot CLI, Gemini CLI, Grok Build (formerly Cursor), Antigravity, OpenCode and more.
</p>

<p align="center">
  <a href="#install">Install</a> ·
  <a href="#how-to-use-it">How to use it</a> ·
  <a href="#the-phases">Phases</a> ·
  <a href="#what-you-get">What you get</a> ·
  <a href="examples/studybuddy/">Example</a> ·
  <a href="docs/INSTALL.md">Install guide</a> ·
  <a href="docs/FAQ.md">FAQ</a> ·
  <a href="CONTRIBUTING.md">Contributing</a>
</p>

<p align="center">
  <a href="https://github.com/abdullahafaq/groundwork/actions/workflows/checks.yml"><img alt="Checks" src="https://img.shields.io/github/actions/workflow/status/abdullahafaq/groundwork/checks.yml?branch=main&style=for-the-badge&label=checks&labelColor=0F1A16&logo=githubactions&logoColor=white"></a>
  <a href="LICENSE"><img alt="Licence: MIT" src="https://img.shields.io/badge/licence-MIT-10B981?style=for-the-badge&labelColor=0F1A16"></a>
  <a href="#install"><img alt="Works in any agent" src="https://img.shields.io/badge/works%20in-any%20agent-10B981?style=for-the-badge&labelColor=0F1A16"></a>
  <a href="#the-phases"><img alt="10 skills" src="https://img.shields.io/badge/skills-10-10B981?style=for-the-badge&labelColor=0F1A16"></a>
</p>

---

AI coding agents build what you describe. If you describe a project in one line, they guess the rest: who it is for, what the first version includes, which stack to use, what could go wrong and what done looks like. Projects built on those guesses tend to drift.

groundwork runs day zero before any code is written. It asks plain-English questions one at a time, always with a recommended default, and writes the documents a professional team would write. It then sets up the repo and leaves an `AGENTS.md` behind, so every later session follows the plan instead of guessing. The roadmap is written as prompts you can paste into an agent, one task per session.

It explains as it goes. At the Beginner level every term (PRD, ADR, CI) is explained the first time it appears.

## Install

groundwork is a bundle of self-contained Agent Skills, packaged for each agent from this one repository. Pick yours:

| Agent | Install |
| --- | --- |
| **Claude Code** | `/plugin marketplace add abdullahafaq/groundwork` then `/plugin install groundwork@groundwork` |
| **Codex** | `codex plugin marketplace add abdullahafaq/groundwork`, then install from `/plugins` |
| **Grok Build** | Customize, then Plugins, and add `https://github.com/abdullahafaq/groundwork` |
| **GitHub Copilot CLI** | `copilot plugin marketplace add abdullahafaq/groundwork` then `copilot plugin install groundwork@groundwork` |
| **Antigravity** | `agy plugin install https://github.com/abdullahafaq/groundwork` |
| **Gemini CLI** | `gemini extensions install https://github.com/abdullahafaq/groundwork` |
| **OpenCode and others** | `npx skills add abdullahafaq/groundwork` (Node 22.20 or newer) |
| **Manual** | Copy `skills/*` into `.agents/skills/` (project) or `~/.agents/skills/` (global) |

Details, update and uninstall steps, and troubleshooting are in the [install guide](docs/INSTALL.md). It also says which routes have been checked and which have not.

## How to use it

Open your agent in an empty folder, or in a repo that has no docs yet, and say:

```
I have an app idea, help me start it properly
```

or run the `groundwork` skill directly. It asks what you are building and who it is for, then one setup question with a recommended answer: Standard, Guided and Beginner, or Quick, Express and Beginner, or customise. If you customise, it asks three more things:

1. How deep to go (Quick, Standard or Full). Quick suits a first or weekend project, Standard suits an app going to real users.
2. How hands-on you want to be (Guided or Express).
3. How much to explain (Beginner or Experienced).

| Depth | What you get |
| --- | --- |
| **Quick** (about 10 minutes) | A short PRD, a stack decision record, the repo skeleton with `AGENTS.md`, and a roadmap. Design, Security and Infra are skipped, but the security rules still go into `AGENTS.md` and CI. |
| **Standard** (about 30 minutes) | Brief, Design, Stack, Security, Scaffold and Plan. Infra is skipped, and spend caps and backups become roadmap tasks. |
| **Full** (about 60 minutes) | All seven phases, including the infra plan with hosting, costs and backups. |

| Mode | What happens |
| --- | --- |
| **Guided** | Stops after each phase for your approval: approve, change, or skip. |
| **Express** | Asks only what it must, keeps going, lists every assumption for you to check, then shows one combined summary at the end. It still asks before installs, `git init` and overwriting files. |

If you already have a `SPEC.md` from [specstarter](https://abdullahafaq.github.io/specstarter/), the brief phase imports it instead of asking again. Progress is saved in `docs/HANDBOOK.md`, so you can stop and resume, and starting a fresh session before the scaffold phase keeps the output sharper.

Using both tools: save specstarter's download as `SPEC.md` in the project folder first. The brief phase imports it, the scaffold phase merges its `AGENTS.md` with the one groundwork writes (and asks before changing yours), and groundwork's `docs/roadmap/ROADMAP.md` replaces the spec's T1, T2 task plan. Follow the roadmap (M0.1 first).

When it finishes you get the first roadmap task as a prompt:

```
Read AGENTS.md, then do task M0.1 from docs/roadmap/ROADMAP.md.
```

Each roadmap task is shaped like a prompt (Goal, Context, Constraints, Done when) and is meant to run in one session.

## The phases

<p align="center">
  <img src="assets/groundwork-flow.svg" width="100%" alt="The seven phases in order: Brief, Design, Stack, Security, Infra, Scaffold and Plan, each writing one document, followed by task M0.1 of the roadmap.">
</p>

`groundwork` runs the seven phases in order. Each is also its own skill, so you can run one alone, for example a threat model for a project you already started.

| Skill | Phase | What it does | Writes |
| --- | --- | --- | --- |
| `/groundwork` | all | Works out where you are, asks the opening questions, runs the phases and resumes later. | `docs/HANDBOOK.md` |
| `/groundwork-brief` | 1 | Problem, users, stories, MVP scope and what is not in v1. Imports a specstarter `SPEC.md`. | `docs/product/PRD.md` |
| `/groundwork-design` | 2 | User flows, screens and their states, data model and API. | `docs/design/DESIGN.md` |
| `/groundwork-stack` | 3 | Picks a proven stack on purpose and records the reasons. | `docs/architecture/` |
| `/groundwork-security` | 4 | A beginner-friendly threat model and a baseline checklist. | `docs/security/THREAT-MODEL.md` |
| `/groundwork-infra` | 5 | Environments, CI/CD, backups, monitoring and costs. | `docs/infra/INFRA.md` |
| `/groundwork-scaffold` | 6 | Sets up a runnable repo with lint, tests and CI. Asks before running any installer. | repo files, `AGENTS.md` |
| `/groundwork-plan` | 7 | Milestones and prompt-shaped tasks. | `docs/roadmap/ROADMAP.md` |
| `/groundwork-map` | any time | Gives a growing repo a map for agents: folder cards and playbooks. | folder `AGENTS.md` cards |
| `/groundwork-review` | any time | A sceptical review of any repo's docs and setup, with ranked fixes. | a review in the chat |

More in [Skills](docs/SKILLS.md).

## What you get

Plain Markdown in your project, which you can read, edit and commit:

```
your-project/
├── AGENTS.md                     rules any AI agent follows in this repo
├── CLAUDE.md                     points Claude Code at AGENTS.md
├── README.md, LICENSE, CONTRIBUTING.md, SECURITY.md
├── .github/                      CI, Dependabot, issue and PR templates
└── docs/
    ├── HANDBOOK.md               summary, phase status, decisions
    ├── product/PRD.md
    ├── design/DESIGN.md
    ├── architecture/
    │   ├── ARCHITECTURE.md
    │   └── adr/                  one record per decision
    ├── security/THREAT-MODEL.md
    ├── infra/INFRA.md
    └── roadmap/ROADMAP.md        milestones and prompt-shaped tasks
```

At Quick depth you get a subset of these. [examples/studybuddy](examples/studybuddy/) shows a complete run for a study-room booking app.

## How it fits with the rest

- **[specstarter](https://abdullahafaq.github.io/specstarter/)** is a free in-browser tool that turns an idea into a `SPEC.md`. groundwork imports it as the starting brief.
- **[howtovibe](https://howtovibe.iabd.dev/)** is the free course on building with AI the proper way. groundwork is the day-zero step of that method.
- **[vibepatrol](https://github.com/abdullahafaq/vibepatrol)** is a safety scanner for AI-built apps. The scaffold phase adds it to your CI, and the threat model recommends it.

## Safety

- It writes files only in your project folder.
- It asks before running an installer or project generator, before `git init`, before creating GitHub issues and before overwriting a file.
- It never commits and never pushes.
- It never writes a real secret into a file. Secrets go in a git-ignored `.env`, and `.env.example` holds placeholders.
- It never writes your app's feature code. It stops at a runnable skeleton and a plan.

groundwork has no server and sends nothing anywhere. Your conversation goes where your agent normally sends it.

## Docs

| Doc | What is in it |
| --- | --- |
| [Install](docs/INSTALL.md) | Per-agent install, update, uninstall and troubleshooting. |
| [How it works](docs/HOW-IT-WORKS.md) | The flow, depths, modes, approval gates, resuming and design principles. |
| [Skills](docs/SKILLS.md) | Every skill: when to use it, what it asks, what it writes. |
| [Customising](docs/CUSTOMISING.md) | Change templates and stack defaults, or fork it for a team or course. |
| [FAQ](docs/FAQ.md) | Common questions. |
| [Changelog](CHANGELOG.md) | What changed in each release. |

## Contributing

Better templates, sharper questions, new stack defaults and bug reports are welcome. Start with [CONTRIBUTING.md](CONTRIBUTING.md). The repo has no dependencies: `npm run sync:check` and `npm run validate` run the same checks as CI.

## Security

To report a problem, including a skill or template that gives unsafe advice, see [SECURITY.md](SECURITY.md).

## Licence

[MIT](LICENSE) © 2026 Abdullah Afaq
