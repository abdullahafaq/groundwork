# Changelog

All notable changes to groundwork. The format follows [Keep a Changelog](https://keepachangelog.com/en/1.1.0/), and versions follow [Semantic Versioning](https://semver.org/).

## [Unreleased]

## [0.2.0] - 2026-12-21

### Added

- Cross-agent packaging from one repository: a root `plugin.json` (Agent Plugins 1.0) for Codex, GitHub Copilot CLI, Grok Build and Antigravity, `.claude-plugin/` for Claude Code, `.agents/plugins/marketplace.json` for Codex, `.github/plugin/marketplace.json` for Copilot CLI, `.cursor-plugin/plugin.json` for Grok Build and `gemini-extension.json` for Gemini CLI. `npx skills add abdullahafaq/groundwork` covers OpenCode and many other agents.
- Depth modes (Quick, Standard, Full) alongside Guided and Express.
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

[Unreleased]: https://github.com/abdullahafaq/groundwork/compare/v0.2.0...HEAD
[0.2.0]: https://github.com/abdullahafaq/groundwork/compare/v0.1.0...v0.2.0
[0.1.0]: https://github.com/abdullahafaq/groundwork/releases/tag/v0.1.0
