<p align="center">
  <img src="assets/logo.svg" width="440" alt="groundwork logo: three rows of foundation blocks next to the word groundwork">
</p>

<h1 align="center">groundwork</h1>

<p align="center">
  Start your project the way a senior engineer would.<br>
  One command turns your idea into a PRD, a design, an architecture, a threat model, an infra plan,<br>
  a roadmap and a properly set-up repo, and explains every step.
</p>

<p align="center">
  <a href="#install">Install</a> ·
  <a href="#quick-start">Quick start</a> ·
  <a href="#what-you-get">What you get</a> ·
  <a href="#the-skills">Skills</a> ·
  <a href="examples/studybuddy/">Example</a> ·
  <a href="#docs">Docs</a> ·
  <a href="docs/FAQ.md">FAQ</a>
  <br><br>
  <a href="https://github.com/abdullahafaq/groundwork/actions/workflows/checks.yml"><img alt="Checks" src="https://img.shields.io/github/actions/workflow/status/abdullahafaq/groundwork/checks.yml?branch=main&style=for-the-badge&label=checks&labelColor=0E1A2B"></a>
  <a href="LICENSE"><img alt="Licence: MIT" src="https://img.shields.io/badge/licence-MIT-F5A524?style=for-the-badge&labelColor=0E1A2B"></a>
  <a href="#the-skills"><img alt="10 skills" src="https://img.shields.io/badge/skills-10-8CC4F2?style=for-the-badge&labelColor=0E1A2B"></a>
  <a href="#install"><img alt="Works with Claude Code" src="https://img.shields.io/badge/works%20with-Claude%20Code-D97757?style=for-the-badge&labelColor=0E1A2B"></a>
</p>

Most beginner projects don't die because the code is hard. They die because nobody decided what the thing actually was, which stack it was on, or what "done" looked like, so the AI kept guessing and the project drifted until it broke at about 70%. Professional engineers don't start with code. They start with a short brief, a design, a stack they picked on purpose, a quick look at what could go wrong, and a repo that's set up to stay healthy. I built groundwork so students and anyone coming to coding through AI can start that way too, without already knowing what any of those words mean.

> [!TIP]
> New to building with AI? groundwork is one step of **[howtovibe](https://abdullahafaq.github.io/howtovibe/)**, a free course on vibe coding the proper way: plan, structure, prompt, secure and ship like an engineer.

## The problem

If you're new, the first message you send is usually something like "build me a study app with login". What comes back often runs. Then a week later:

- The AI forgets what you agreed and rewrites half the app in a different style.
- There's an API key in the frontend code, and it's on GitHub.
- Nobody wrote down what the MVP was, so it keeps growing and never ships.
- There are no tests, no CI, no backups and no idea what it'll cost if people actually use it.

None of that is a coding problem. It's a "day zero" problem. groundwork runs day zero with you: it asks you plain-English questions one at a time, always offers a sensible default so you're never stuck, writes the real documents a professional team would write, sets up the repo, and leaves rules behind so every future AI session sticks to the plan.

It also teaches as it goes. Every document has short "Why pros do this" notes, and in Beginner mode every term (PRD, ADR, RLS, CI) is explained the first time it comes up.

## How it works

<p align="center">
  <img src="assets/flow.svg" width="100%" alt="How /groundwork runs: seven phases in order, Brief, Design, Stack, Security, Infra, Scaffold and Plan, each ending at an approval gate where you approve, change or skip. Each phase writes one document. After Plan you start building with task 1 of the roadmap. docs/HANDBOOK.md tracks the status of every phase.">
</p>

You run `/groundwork` once. It asks what you're building and who it's for, how much explaining you want (**Beginner** or **Experienced**) and how hands-on you want to be:

| Mode | What happens |
| --- | --- |
| **Guided** (default) | Stops after every phase, shows a short summary and asks: approve, change something, or skip? |
| **Express** | Makes reasonable assumptions, asks only questions it can't answer for you, and lists every assumption in an "Assumptions to check" section of each document. |

Then it goes through the seven phases in order. Each one reads the documents before it, so the stack matches the design, every threat has a fix, and every roadmap task points back to a feature in the PRD. Progress lives in `docs/HANDBOOK.md`, so you can close the chat halfway through and `/groundwork` picks up where you left off.

groundwork stops at a healthy, empty-but-runnable project and a plan. It never writes your app's features for you. That part is yours (or your agent's, now that it has a plan to follow).

More detail in [How it works](docs/HOW-IT-WORKS.md).

## Install

groundwork is a [Claude Code](https://code.claude.com/docs) plugin. In Claude Code, run:

```
/plugin install groundwork --marketplace abdullahafaq/groundwork
```

Or add the marketplace first, then install from it:

```
/plugin marketplace add abdullahafaq/groundwork
/plugin install groundwork@groundwork
```

> [!NOTE]
> groundwork is plain Markdown skills in the open [Agent Skills](https://agentskills.io) format, so Codex and other agents can use it too. See [Works with other agents](#works-with-other-agents).

## Quick start

Make a new folder for your idea (or open an existing repo that has no docs yet), start Claude Code in that folder, and run:

```
/groundwork
```

The first question is always the same:

> In a sentence or two, what are you building and who is it for?

Answer like you'd explain it to a friend, for example *"An app where uni students book a study room slot and find people from the same course to study with."* groundwork takes it from there, one question at a time. If you don't know an answer, say so: it suggests a default and explains why.

When it's finished you get a summary of every file it made, the first task from your roadmap, and the exact prompt to start building with:

```
Read AGENTS.md and docs/HANDBOOK.md, then do task M0.1 from docs/roadmap/ROADMAP.md.
```

> [!TIP]
> Want to see the output before you try it? [examples/studybuddy](examples/studybuddy/) is a complete run for the study room idea above, made in Express mode at the Beginner explain level.

## What you get

Everything lands in your project, in plain Markdown you can read, edit and commit:

```
your-project/
├── AGENTS.md                     rules any AI agent follows in this repo
├── CLAUDE.md                     points Claude Code at AGENTS.md
├── README.md, LICENSE, CONTRIBUTING.md, SECURITY.md
├── .env.example, .gitignore, .editorconfig
├── lint, format and test config for your stack (with one passing test)
├── .github/
│   ├── workflows/ci.yml          install, lint, typecheck, test, build, vibepatrol
│   ├── dependabot.yml            weekly dependency updates
│   ├── PULL_REQUEST_TEMPLATE.md
│   └── ISSUE_TEMPLATE/           bug.yml, feature.yml
└── docs/
    ├── HANDBOOK.md               start here: summary, status of every phase, decisions
    ├── product/PRD.md            problem, users, user stories, MVP and "not in v1"
    ├── design/DESIGN.md          user flows, screens and states, data model, API
    ├── architecture/
    │   ├── ARCHITECTURE.md       system diagram, stack with reasons, scaling limits
    │   └── adr/                  0001-record-architecture-decisions.md, 0002-<your-stack>.md, ...
    ├── security/THREAT-MODEL.md  what could go wrong, who can see what, secrets plan, checklist
    ├── infra/INFRA.md            environments, hosting, CI/CD, backups, costs at 0, 100 and 10k users
    └── roadmap/ROADMAP.md        milestones M0 to M3, first tasks with acceptance criteria
```

Diagrams are [Mermaid](https://mermaid.js.org), so they render straight on GitHub. Nothing outward-facing happens without asking first: groundwork asks before it installs packages, runs `git init` or creates GitHub issues, and it never pushes.

## The skills

`/groundwork` runs everything in order. Each phase is also its own skill, so you can run one on its own (say, a threat model for a project you already started).

| Skill | Phase | What it does | Writes |
| --- | --- | --- | --- |
| `/groundwork` | all | Works out where you are, asks the opening questions, runs each phase in order with an approval gate after each, and resumes where you left off. | `docs/HANDBOOK.md` |
| `/groundwork-brief` | 1 | Pins down the problem, users, user stories (MoSCoW), MVP scope, what's *not* in v1, and how you'll know it worked. | `docs/product/PRD.md` |
| `/groundwork-design` | 2 | User flows, every screen with its empty, loading and error states, the data model and the API surface. | `docs/design/DESIGN.md` |
| `/groundwork-stack` | 3 | Classifies your project and picks a boring, proven stack on purpose, with trade-offs and the reasons written down. | `docs/architecture/ARCHITECTURE.md`, ADRs |
| `/groundwork-security` | 4 | A threat model a beginner can actually do: assets, trust boundaries, STRIDE table, auth, secrets, and a baseline checklist. | `docs/security/THREAT-MODEL.md` |
| `/groundwork-infra` | 5 | Environments, hosting, CI/CD, migrations, backups, monitoring, spend caps, and a cost table at 0, 100 and 10,000 users. | `docs/infra/INFRA.md` |
| `/groundwork-scaffold` | 6 | Sets up the repo for your stack: README, CI, lint, tests, templates, `SECURITY.md`, `AGENTS.md`. Asks before running any installer. | repo files, `AGENTS.md`, `CLAUDE.md` |
| `/groundwork-plan` | 7 | Milestones from a walking skeleton to MVP and beyond, and the first 10 to 20 small tasks with acceptance criteria. | `docs/roadmap/ROADMAP.md` |
| `/groundwork-map` | after 6, or any time | Gives a growing repo a map: a short `AGENTS.md` card in each important folder, a Map in the root `AGENTS.md`, and playbooks for repeatable jobs, then checks a fresh agent can find its way. Can tidy a messy repo, asking first. | folder cards, `docs/playbooks/` |
| `/groundwork-review` | any time | Reviews your docs and repo like a sceptical staff engineer, lists gaps by severity with concrete fixes, and offers to apply them. Works on any repo. | a review in the chat |

If another plugin already uses one of these names, use the full form, like `/groundwork:groundwork-brief`. You can also just ask in plain words ("do a threat model for this repo") and Claude Code picks the right skill. Full details are in [Skills](docs/SKILLS.md).

## See a real example

[examples/studybuddy](examples/studybuddy/) is the full output for *StudyBuddy*, an app where uni students book study room slots and find people from their course to study with. It's on Next.js, Supabase and Vercel, and has the whole `docs/` tree, `AGENTS.md` and `CLAUDE.md`. Good places to start:

- [The handbook](examples/studybuddy/docs/HANDBOOK.md), which is what groundwork reads to resume.
- [The PRD](examples/studybuddy/docs/product/PRD.md), to see how small an MVP should be.
- [The threat model](examples/studybuddy/docs/security/THREAT-MODEL.md), to see what "security" means on day zero.

## Works with other agents

The skills follow the open [Agent Skills](https://agentskills.io) format (a folder with a `SKILL.md`), and the templates are plain Markdown, so nothing here is tied to one tool.

- **Claude Code:** install the plugin as above.
- **Codex:** copy the skills, templates and reference folders into `~/.agents/` (or a project's `.agents/`) and call `$groundwork`.
- **Cursor and others:** point the agent at `skills/groundwork/SKILL.md` and tell it where the repo lives.

Step-by-step setup for each is in [Other agents](docs/OTHER-AGENTS.md).

## Pairs with vibepatrol

[vibepatrol](https://github.com/abdullahafaq/vibepatrol) is my other project: a beginner-friendly safety scanner for AI-built apps that catches things like leaked keys before they hit GitHub. groundwork's threat model recommends it, and the scaffold phase adds it as a step in your CI:

```
npx --yes vibepatrol@latest --fail-on high
```

groundwork helps you start safe. vibepatrol helps you stay that way.

## Docs

| Doc | What's in it |
| --- | --- |
| [How it works](docs/HOW-IT-WORKS.md) | The flow, the approval gates, resuming, and what it will and won't do. |
| [Skills](docs/SKILLS.md) | Every skill: when to use it, what it asks, what it writes. |
| [Customising](docs/CUSTOMISING.md) | Change the templates and stack defaults, or fork it for your team or uni course. |
| [Other agents](docs/OTHER-AGENTS.md) | Using groundwork with Codex, Cursor and other agents. |
| [FAQ](docs/FAQ.md) | The questions people actually ask. |

The building blocks live in [`templates/`](templates/) (the documents it fills in) and [`reference/`](reference/) (stack defaults, the security baseline, a beginner glossary and the interview guide).

## FAQ

**Does it write my app?** No. It stops at a healthy, runnable skeleton and a plan. Writing the features is the next step, and now your agent has a plan to follow.

**I don't know what a PRD or a threat model is. Is that a problem?** That's who it's for. Pick the Beginner explain level and every term gets explained when it comes up.

**Can I use it on a project I already started?** Yes. Run `/groundwork` in the repo and it works around what's there, or run `/groundwork-review` for a list of gaps.

**What does it cost?** groundwork is free and MIT licensed. It runs inside your agent, so it uses your normal Claude Code (or other agent) usage.

More in the [FAQ](docs/FAQ.md).

## Contributing

Ideas, better templates, new stack defaults and bug reports are all very welcome. Start with [CONTRIBUTING.md](CONTRIBUTING.md). The repo has no dependencies; `npm run validate` checks everything CI checks.

## Security

If you find a security problem (including a template or skill that gives unsafe advice), please report it privately. See [SECURITY.md](SECURITY.md).

## Licence

[MIT](LICENSE) © 2026 Abdullah Afaq
