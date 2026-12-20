# Changelog

All notable changes to groundwork. The format follows [Keep a Changelog](https://keepachangelog.com/en/1.1.0/), and versions follow [Semantic Versioning](https://semver.org/).

## [Unreleased]

## [0.2.3] - 2026-12-21

### Fixed

- The roadmap template's first task prompt reads "Read AGENTS.md, then do task M0.1 from docs/roadmap/ROADMAP.md.", matching the skills and the course.
- CONTRIBUTING says the version and vibepatrol pin checks run inside `npm run validate`.
- vibepatrol is pinned to 0.2.4.

## [0.2.2] - 2026-12-21

### Added

- `npm run validate` now checks every plugin manifest (Codex, Copilot, Gemini, Grok Build, Antigravity) for valid JSON, matching name and version, and folders that exist, and the CI workflow just calls it.
- `npm run validate` fails if the repo pins more than one vibepatrol version.
- A short note in the README, FAQ and scaffold skill on using specstarter and groundwork together: `SPEC.md` first, `AGENTS.md` merged rather than overwritten, and the roadmap replaces the spec's task plan.
- The orchestrator now asks one setup question with a recommended answer (Standard, Guided, Beginner, or Quick, Express, Beginner, or customise) instead of three separate questions, says which depth fits which project, and suggests a fresh session before Scaffold.

### Changed

- vibepatrol is pinned to `0.2.3` everywhere.
- CI templates use `actions/checkout@v7` and `actions/setup-node@v7`, matching this repo's own workflow.
- The StudyBuddy example says it is the Full depth showcase.

### Fixed

- `docs/CUSTOMISING.md` and `CONTRIBUTING.md` no longer tell contributors to add guidance comments or "Why pros do this" notes to templates. The validator rejects comments, and the notes were removed earlier.
- `docs/SKILLS.md` matches the threat model skill (6 to 12 threats, baseline status).
- The single-skill Gemini install example uses `groundwork-security`, which works alone, not the orchestrator.
- `scripts/map-check.mjs` no longer crashes on a literal `%` in a link, and a leading `/` resolves from the project root.

## [0.2.1] - 2026-12-21

### Changed

- The start phrase is now "I have an app idea, help me start it properly" everywhere.
- The first-task prompt is "Read AGENTS.md, then do task M0.1 from docs/roadmap/ROADMAP.md." in the README, the docs and the phase diagram. The diagram file is renamed to `assets/groundwork-flow.svg`.
- Every doc lists the same four opening questions in the skill's order: idea, depth, mode, explain level.
- A phase skill run on its own no longer says it creates `docs/HANDBOOK.md`. It uses Standard, Guided and Beginner and suggests running `/groundwork` first.
- vibepatrol is pinned to `0.2.2` in the CI templates, the `AGENTS.md` and infra templates, the threat model, the security baseline and the example.
- The stack skill's Done when list now depends on depth: Quick writes only ADR 0002 and no `ARCHITECTURE.md`. The handbook and `AGENTS.md` templates mention `ARCHITECTURE.md` only if it exists.
- The generator recipe has a PowerShell version for Windows.
- `SECURITY.md` lists all three scripts and says the skills never commit or push.
- `CONTRIBUTING.md` now matches the real skill length and section names.
- Wording: the README and changelog no longer call depth a "mode".

### Added

- The security baseline rule map covers vibepatrol rules `VP015` to `VP018`.

## [0.2.0] - 2026-12-21

### Added

- Cross-agent packaging from one repository: a root `plugin.json` (Agent Plugins 1.0) for Codex, GitHub Copilot CLI, Grok Build and Antigravity, `.claude-plugin/` for Claude Code, `.agents/plugins/marketplace.json` for Codex, `.github/plugin/marketplace.json` for Copilot CLI, `.cursor-plugin/plugin.json` for Grok Build and `gemini-extension.json` for Gemini CLI. `npx skills add abdullahafaq/groundwork` covers OpenCode and many other agents.
- Three depths (Quick, Standard, Full) alongside the two modes (Guided and Express).
- Prompt-shaped roadmap tasks (Goal, Context, Constraints, Done when), one task per session.
- The brief phase imports a specstarter `SPEC.md` when one exists.
- `docs/INSTALL.md` with per-agent install, update, uninstall and troubleshooting.
- npm scripts `sync`, `sync:check` and `validate`, and CI checks for skill sync, manifest version agreement and `npx skills add ./ --list`.

### Changed

- Skills are self-contained: each `skills/<name>/` holds its own `references/` and `assets/` and uses relative paths. Shared sources live in `shared/` and are copied in by a sync script.
- Leaner, agent-neutral README and docs, with the Claude-only framing and old install steps removed.
- New branding: a green foundation-layers mark, `assets/groundwork-logo.svg` and `assets/groundwork-mark.svg`, and a redrawn phase diagram.

### Removed

- `docs/OTHER-AGENTS.md`, replaced by `docs/INSTALL.md`.
- `assets/logo.svg`, replaced by `assets/groundwork-logo.svg`.

## [0.1.0] - 2026-12-20

First release. Laying the foundations.

### Added

- `/groundwork`, the orchestrator: works out whether you're starting fresh, adding docs to an existing repo or resuming, asks the opening questions (what you're building and for whom, Beginner or Experienced explain level, Guided or Express mode), then runs every phase in order with an approval gate after each.
- Seven phase skills, each usable on its own: `/groundwork-brief` (PRD), `/groundwork-design` (flows, screens, data model, API), `/groundwork-stack` (architecture and ADRs), `/groundwork-security` (threat model and baseline checklist), `/groundwork-infra` (environments, CI/CD, backups, costs), `/groundwork-scaffold` (a healthy, runnable repo with `AGENTS.md`) and `/groundwork-plan` (milestones and first tasks).
- `/groundwork-map`: a map of the repo for agents. Short `AGENTS.md` cards in each important folder, a Map in the root `AGENTS.md`, numbered playbooks where every step ends with a check, an optional Tidy mode for messy repos, and `scripts/map-check.mjs` plus a cold-start test to prove a fresh agent can find its way. Inspired by the Interpretable Context Methodology paper.
- `/groundwork-review`: a sceptical staff-engineer review of any repo's docs and setup, with gaps ranked by severity and concrete fixes.
- `docs/HANDBOOK.md` in your project tracks every phase (Not started, Draft, Approved, Skipped) so you can stop and resume.
- Document templates in `templates/`, plus `reference/` with stack defaults, the security baseline, a beginner glossary and the interview guide.
- A complete worked example in `examples/studybuddy`.
- `scripts/validate.mjs`: zero-dependency checks for the plugin manifests, skill frontmatter, template paths, house style and relative links, run on every push.

[Unreleased]: https://github.com/abdullahafaq/groundwork/compare/v0.2.3...HEAD
[0.2.3]: https://github.com/abdullahafaq/groundwork/compare/v0.2.2...v0.2.3
[0.2.2]: https://github.com/abdullahafaq/groundwork/compare/v0.2.1...v0.2.2
[0.2.1]: https://github.com/abdullahafaq/groundwork/compare/v0.2.0...v0.2.1
[0.2.0]: https://github.com/abdullahafaq/groundwork/compare/v0.1.0...v0.2.0
[0.1.0]: https://github.com/abdullahafaq/groundwork/releases/tag/v0.1.0
