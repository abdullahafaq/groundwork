# Skills

groundwork ships ten skills. `/groundwork` runs the seven phase skills in order. Each phase skill also works on its own, and `/groundwork-map` and `/groundwork-review` work on any repo.

| Skill | Phase | Writes |
| --- | --- | --- |
| [`/groundwork`](#groundwork) | all | `docs/HANDBOOK.md`, plus everything below |
| [`/groundwork-brief`](#groundwork-brief) | 1 | `docs/product/PRD.md` |
| [`/groundwork-design`](#groundwork-design) | 2 | `docs/design/DESIGN.md` |
| [`/groundwork-stack`](#groundwork-stack) | 3 | `docs/architecture/ARCHITECTURE.md`, `docs/architecture/adr/` |
| [`/groundwork-security`](#groundwork-security) | 4 | `docs/security/THREAT-MODEL.md` |
| [`/groundwork-infra`](#groundwork-infra) | 5 | `docs/infra/INFRA.md` |
| [`/groundwork-scaffold`](#groundwork-scaffold) | 6 | repo files, `AGENTS.md`, `CLAUDE.md` |
| [`/groundwork-plan`](#groundwork-plan) | 7 | `docs/roadmap/ROADMAP.md` |
| [`/groundwork-map`](#groundwork-map) | after scaffold, or any time | folder `AGENTS.md` cards, a Map in the root `AGENTS.md`, `docs/playbooks/` |
| [`/groundwork-review`](#groundwork-review) | any time | a review in the chat (and fixes, if you say yes) |

> [!TIP]
> Skills are namespaced by plugin in Claude Code. The short names above work unless another command already uses the name; if so, use the full form, like `/groundwork:groundwork-security`. You can also ask in plain words ("write a threat model for this app") and Claude Code picks the skill from its description.

Every skill is self-contained: it carries its own `references/` and `assets/` and uses relative paths. The orchestrator offers three depths (Quick, Standard, Full) and two modes (Guided, Express). See [How it works](HOW-IT-WORKS.md#depth-and-mode).

Every phase skill starts the same way: it reads `docs/HANDBOOK.md` for your depth, mode and explain level (if there's no handbook yet, it does not create one: it uses Standard, Guided and Beginner, and suggests running `/groundwork` first to set up the handbook), reads the earlier documents, and only asks what they don't already answer. If an earlier document is missing, it says which one and offers to run that phase first.

---

## `/groundwork`

**The orchestrator.** Runs the whole day zero, start to finish.

- **Use it when** you have an idea and nothing else, you have a repo with no docs, or you started a run earlier and want to carry on.
- **It asks** what you're building and who it's for, then one setup question with a recommended answer (Standard, Guided and Beginner, or Quick, Express and Beginner, or customise). Customising asks for the depth (Quick, Standard or Full), your mode (Guided or Express) and your explain level (Beginner or Experienced).
- **It writes** `docs/HANDBOOK.md` and keeps it up to date, then runs each phase in order with an approval gate after each.
- **It finishes** with a quick consistency review, a tree of everything created, the first roadmap task, and the prompt to start it.

See [How it works](HOW-IT-WORKS.md) for the full flow.

## `/groundwork-brief`

**Phase 1: the product brief.** Pins down what you're building before anyone designs anything.

- **Use it when** there's an idea but no PRD (product requirements document: a short description of the problem, the users and what v1 must do).
- **It asks** about the problem, who has it, what they do today, what v1 must do, what it won't do yet, how you'll know it worked, your constraints (time, budget, skills) and whether it touches anything sensitive (payments, health data, children, location).
- **It writes** `docs/product/PRD.md`: problem statement, up to two personas, jobs to be done, user stories with MoSCoW priority (Must, Should, Could, Won't), MVP scope with an explicit "not in v1" list, success metrics, constraints, risks and open questions.
- **Coaching:** it pushes back gently on scope creep. An MVP should be buildable in 2 to 4 weeks of evenings, and everything else goes under "Later".

## `/groundwork-design`

**Phase 2: the design.** Turns the brief into flows, screens and data.

- **Use it when** you have a PRD and need to know what the app actually looks like and stores.
- **It asks** only what the PRD leaves open, usually 3 to 6 questions: whether people sign in, which device they mostly use, which flow matters most, whether the data model matches real life, and who can see what.
- **It writes** `docs/design/DESIGN.md`: core user flows (numbered steps and a Mermaid flowchart), a screen list with purpose and key states (empty, loading, error), the data model (entities, fields, relations and a Mermaid ER diagram), the API surface (endpoints or server actions, and whether each needs sign-in), edge cases, accessibility basics and the tone for the app's wording.

## `/groundwork-stack`

**Phase 3: architecture and stack.** Picks the tools on purpose and writes down why.

- **Use it when** the design is settled and you need to choose a stack, or you want an existing choice written up properly.
- **It asks** whether you have a reason to use something specific. If not, it classifies the project (web app, static site, API, mobile app, CLI, AI app, browser extension, data notebook or game) and recommends the default from `shared/reference/stack-defaults.md`.
- **It writes** `docs/architecture/ARCHITECTURE.md` (a Mermaid system diagram, components, a stack table with reasons, data flow and scaling limits), `docs/architecture/adr/0001-record-architecture-decisions.md` and `docs/architecture/adr/0002-<stack-choice>.md`. ADRs (architecture decision records) are one-page notes of a decision and why it was made. It also goes back to `docs/design/DESIGN.md` to add the real data types, a schema sketch and how each action runs on the chosen stack.
- **Principles:** choose boring technology, keep the fewest moving parts, and prefer managed services to running your own. For AI apps: model calls only from the server, streaming, a cost-per-request estimate, versioned prompts and an evals folder.

## `/groundwork-security`

**Phase 4: the threat model.** A lightweight one that a beginner can actually do, in about 15 minutes.

- **Use it when** a project has a design and architecture but no threat model, or you want to know how to make a new app safe before building it.
- **It asks** what personal data you store, who can do what, whether anything costs money per use (and the most you'd be OK losing in a bad month), whether you take payments, whether users can post content others see, and where your users are.
- **It writes** `docs/security/THREAT-MODEL.md`: assets, actors, trust boundaries (Mermaid), a STRIDE table of 6 to 12 threats specific to your app with likelihood, impact and a concrete fix for each, the sign-in plan (a managed provider), who can read and write each entity (and where that's enforced, like database row level security), a secrets plan, input validation, privacy, abuse cases, rate limits and spend caps with real numbers, dependencies, logging, backups, and a baseline status listing which [security baseline](../shared/reference/security-baseline.md) items are done, not applicable or planned.
- It recommends [vibepatrol](https://github.com/abdullahafaq/vibepatrol) to catch mistakes once you start building.

## `/groundwork-infra`

**Phase 5: infrastructure.** Where it runs, how code gets there, and what it costs.

- **Use it when** you know the stack and need a plan for hosting, deploys, backups and costs.
- **It asks** only what the earlier docs leave open: how many users you expect at first, whether the app will make money (some free plans forbid that), whether you have a domain, and where alerts should go.
- **It writes** `docs/infra/INFRA.md`: environments (local, preview, production), hosting, preview deploys, CI/CD steps, the database migration workflow, backups plus a restore test, monitoring (error tracking, an uptime check, logs), a cost table at 0, 100 and 10,000 users with free-tier limits, spend caps and billing alerts, domain, DNS and HTTPS, and a tiny runbook for "the site is down", "a key leaked", "restore the database" and "surprise bill".

## `/groundwork-scaffold`

**Phase 6: the repo.** Sets the project up so it stays healthy.

- **Use it when** the plan is ready and you want a repo that installs, lints, tests and builds, before any features exist.
- **It asks** which licence you want, and whether it should run the setup commands, let you run them yourself, or write the files only. Nothing is installed or generated without your yes. If you say yes, it uses the stack's official generator and layers the professional files on top.
- **It writes** `README.md` (filled in from your PRD), `LICENSE`, `.gitignore`, `.env.example`, `.editorconfig`, lint and format config for your stack, a test setup with one passing example test, `.github/workflows/ci.yml` (install, lint, typecheck, test, build, plus a [vibepatrol](https://github.com/abdullahafaq/vibepatrol) step), `.github/PULL_REQUEST_TEMPLATE.md`, issue forms for bugs and features, `.github/dependabot.yml`, `CONTRIBUTING.md`, `SECURITY.md`, an `AGENTS.md` filled with your real stack, commands and rules, and a `CLAUDE.md` that points to it. It can also add an optional pre-commit hook.
- It ends with the exact commands to install, run, test and lint, and checks they work.

## `/groundwork-plan`

**Phase 7: the roadmap.** Turns all of the above into work you can start tomorrow.

- **Use it when** the docs and repo are ready and you need milestones and a first task.
- **It asks** how many hours a week you can put in (to set rough targets) and what to call M2 and M3, and asks before creating anything on GitHub.
- **It writes** `docs/roadmap/ROADMAP.md`: milestones with goals and exit criteria (M0 is a walking skeleton deployed to production with CI green, then M1 is the MVP, then M2 and M3), and 10 to 20 small tasks for M0 and M1, each half a day or less, with acceptance criteria, labels, dependencies and links back to the PRD stories and threat-model items they serve.
- **Optional:** with your OK, it creates the labels, milestones and one GitHub issue per task using `gh`.

## `/groundwork-map`

**After scaffold, or any time: a map of the repo for agents.** Keeps a growing codebase easy for an AI (and a new person) to find their way around.

- **Use it when** the code has grown past a handful of folders, the AI keeps reading the wrong files or breaking a rule that only applies to one part of the repo, or a repo you inherited is a mess.
- **It asks** which folders have a job and rules of their own (it proposes the list), and in Tidy mode whether to approve a migration table before anything moves.
- **It writes** a short `AGENTS.md` card in each important folder (what lives here, what to read first, the local rules, what not to do), a `## Map` section in the root `AGENTS.md` that points to the cards, and 2 to 4 numbered playbooks in `docs/playbooks/` where every step ends with a check.
- **It checks** the result with `scripts/map-check.mjs` and a cold-start test: an agent with no memory has to answer four questions about the repo from the files alone.

The idea of folder structure as the agent's map comes from the [Interpretable Context Methodology](https://arxiv.org/abs/2603.16021) paper. groundwork-map is a small, beginner-friendly take on it for software repos.

## `/groundwork-review`

**Any time: a staff-engineer review.** A sceptical second pair of eyes.

- **Use it when** you want to check a groundwork run, or any repo's docs and setup, for gaps. It works on projects groundwork didn't create.
- **It reads** `docs/` and the repo, and checks them for completeness and consistency against the [output contract](../CONTRIBUTING.md#the-output-contract).
- **It reports** gaps ranked by severity, each with a concrete fix, and offers to apply them. The orchestrator runs a quick version (consistency checks only) at the end of every run.
