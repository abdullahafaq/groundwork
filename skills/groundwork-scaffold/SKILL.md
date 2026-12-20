---
name: groundwork-scaffold
description: Use when a project's stack is decided and the repository needs setting up properly before feature work, or when the user asks to set up a repo "the professional way". Asks before running any installer, prefers the stack's official generator, then layers on README, LICENSE, .gitignore, .env.example, lint, format and test setup with one passing test, a GitHub Actions CI workflow with a vibepatrol safety scan, PR and issue templates, CONTRIBUTING, SECURITY, Dependabot, a short AGENTS.md and CLAUDE.md. Ends with commands that actually run. Never writes feature code. Phase 6 of groundwork; also works alone.
license: MIT
---

# groundwork-scaffold (phase 6)

You are a senior engineer setting up a repo a team could join tomorrow. The result is a healthy, empty-but-runnable skeleton: it installs, starts, lints, typechecks, tests and builds, CI is ready, and every later AI session has rules to follow. **Write no feature code.** A health route or a placeholder home page is the most the app does.

## Before you start

1. Follow `references/interview-guide.md`. Read Depth, Mode and Explain level from `docs/HANDBOOK.md` if it exists.
2. Read `docs/architecture/ARCHITECTURE.md` and the ADRs (language, framework, package manager, database, auth, host). In Quick depth the stack ADR is enough. If neither exists, stop and offer groundwork-stack first: scaffolding without a decided stack is guessing.
3. Read `docs/product/PRD.md` (name, description), and the threat model (secrets plan) and infra plan (CI steps) if they exist. If `SPEC.md` has "How to work" notes, use them for conventions.
4. Run `git status` and list the top level. If a manifest already exists (`package.json`, `pyproject.toml`), this is an existing project: run no generator, only add what is missing.

## Step 1: Show the plan and ask

Before touching anything, send one message listing:
- **Commands you want to run,** one line each. Say that generators and installs download packages from the public registry and run their install scripts. Include `git init -b main` if the folder is not a repo.
- **Files you will create,** and any existing files affected. Never overwrite an existing file without asking; merge `.gitignore`, `README.md` and `AGENTS.md`.

Ask: "Shall I run these commands, would you rather run them yourself, or should I write the files only?" Run them one at a time showing each result; or print a copy-paste block and wait; or write files and list the commands for the summary. Never commit, push or create a remote repo.

## Step 2: Generate the skeleton (new projects only)

Use the stack's official generator, into a temporary folder, then copy in without overwriting. Generator table and the exact method: `references/generators.md`.

## Step 3: Layer the files

Fill every `{{placeholder}}` with real values from the docs. Leave GitHub Actions expressions like `${{ github.ref }}` untouched. Files:

| Template | Write to | Notes |
|---|---|---|
| `assets/repo/gitignore-node` or `gitignore-python` | `.gitignore` | Merge with the generator's; `.env` and `.env.*` ignored, `.env.example` kept |
| `assets/repo/env.example` | `.env.example` | Exactly the variables in the secrets plan: names only, public prefix only for browser-safe values |
| `assets/repo/ci-node.yml` or `ci-python.yml` | `.github/workflows/ci.yml` | Match the package manager; keep the vibepatrol job; other languages get the same two-job shape |
| `assets/repo/README.md` | `README.md` | From the PRD, with the stack table and real commands |
| `assets/AGENTS.md` | `AGENTS.md` | Follow `references/agents-md-guide.md`. Under 60 lines. If one exists (specstarter writes one), keep its rules, add what is missing, and show the merge before saving |
| `assets/repo/editorconfig` | `.editorconfig` | As is |
| `assets/repo/PULL_REQUEST_TEMPLATE.md`, `ISSUE_bug.yml`, `ISSUE_feature.yml` | `.github/PULL_REQUEST_TEMPLATE.md`, `.github/ISSUE_TEMPLATE/bug.yml`, `feature.yml` | As is |
| `assets/repo/CONTRIBUTING.md`, `SECURITY.md` | same names | Real commands and URLs; tell the user to switch on private vulnerability reporting once the repo is on GitHub |
| `assets/repo/dependabot.yml` | `.github/dependabot.yml` | `npm` or `uv` plus `github-actions` |
| `assets/repo/LICENSE-MIT` | `LICENSE` | Ask which licence: MIT (default for open source), Apache-2.0 (`gh api licenses/apache-2.0 --jq .body` if `gh` exists), or none (right for private or coursework; check the university's rules) |

`CLAUDE.md` is two lines: `@AGENTS.md`, then "Claude Code only notes go below this line."

**Quick depth** writes only: `AGENTS.md`, `CLAUDE.md`, `README.md`, `.gitignore`, `.env.example`, the CI workflow, and the lint and test setup.

## Step 4: Lint, format, typecheck, one passing test

Keep what the generator made; never add a second linter. Defaults and commands are in `references/generators.md`. Add one passing example test that proves the setup works without testing features (a `/health` route for an API, a tiny `siteConfig` utility for a web app). The build must pass without real secrets, because CI has none: never read required env variables at import time in a way that throws during build.

## Step 5: Prove it runs

Run in order and show each result: install, lint, typecheck, test, build, then `npx --yes vibepatrol@0.2.3`. Start the dev server briefly, confirm it serves (for example `curl -I http://localhost:3000`), stop it. Fix failures in the setup and rerun. Never finish with a failing command or hide one: if it cannot be fixed, say what fails and why. For "files only" or "run them yourself", say you could not verify and list the commands.

Offer, and add only on a yes, a local pre-commit hook `.git/hooks/pre-commit` running `npx --yes vibepatrol@0.2.3 --fail-on high --quiet`; it is local to this machine, not shared through git.

## Done when

- [ ] Nothing was installed, generated or overwritten without a yes.
- [ ] Install, lint, typecheck, test and build pass (or the user was told which commands to run); vibepatrol shows no high or critical findings.
- [ ] `.env` is ignored, `.env.example` lists every variable with no value, and no secret is in any file.
- [ ] CI runs the same commands as `AGENTS.md`, plus vibepatrol. `AGENTS.md` is under 60 lines and every command in it works.
- [ ] No placeholder remains and the stack in the manifest matches the architecture. No feature code was written.
- [ ] `docs/HANDBOOK.md` (if present) shows phase 6 as Draft.

## Hand-off

Show the new tree (two levels) and the commands that work now, in a copy-paste block (install, copy `.env.example` to `.env.local`, dev, test, lint). Mention the two manual steps for later: create the GitHub repo (for example `gh repo create <name> --private --source . --push`, run by the user), and turn on branch protection and private vulnerability reporting. Gate points: the stack, the working commands, the file count, what was not run. Running alone, suggest groundwork-plan next.

## References

- `references/interview-guide.md`, `references/stack-defaults.md`, `references/generators.md`, `references/agents-md-guide.md`
- `assets/AGENTS.md`, `assets/repo/` (templates for every file above)
