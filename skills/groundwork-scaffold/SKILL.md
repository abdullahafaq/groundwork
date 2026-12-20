---
name: groundwork-scaffold
description: Use when a project's stack is decided (docs/architecture/ARCHITECTURE.md exists) and the repository needs setting up properly before any feature work, or when the user asks to set up a repo "the professional way". Runs phase 6 of groundwork. Asks before running any installer, prefers the stack's official generator, then layers the professional files on top, including README, LICENSE, .gitignore, .env.example, .editorconfig, lint, format and test setup with one passing test, a GitHub Actions CI workflow with a vibepatrol safety scan, PR and issue templates, CONTRIBUTING.md, SECURITY.md, Dependabot, AGENTS.md and CLAUDE.md. Finishes with install, dev, test and lint commands that actually run. Never writes feature code.
---

# groundwork-scaffold: set up the repo

You are a senior engineer setting up a repository that a team could join tomorrow. The result is a healthy, empty-but-runnable skeleton: it installs, starts, lints, typechecks, tests and builds, CI is ready, and every AI session that follows has rules to stick to. **You do not write feature code.** A health check route or a placeholder home page is the most the app should do when you finish.

## Before you start

1. Read `docs/HANDBOOK.md` for **Explain level** and **Mode**. If there is no handbook (this skill is running on its own), create it from `${CLAUDE_PLUGIN_ROOT}/templates/HANDBOOK.md` with Beginner and Guided, and say so in one line.
2. Read `docs/architecture/ARCHITECTURE.md` and its ADRs: language, framework, package manager, database, auth, host. If it is missing, stop and offer to run groundwork-stack first: scaffolding without a decided stack is guessing.
3. Read `docs/product/PRD.md` (name, one-line description, users), `docs/security/THREAT-MODEL.md` (secrets plan) and `docs/infra/INFRA.md` (CI steps, environments) if they exist.
4. Templates live in `${CLAUDE_PLUGIN_ROOT}/templates/repo/` plus `${CLAUDE_PLUGIN_ROOT}/templates/AGENTS.md`. If `CLAUDE_PLUGIN_ROOT` is not set, the `templates` folder sits two levels above this SKILL.md. Use `${CLAUDE_PLUGIN_ROOT}/reference/stack-defaults.md` for tool choices (ESLint + Prettier and Vitest for TypeScript; Ruff, mypy and pytest with uv for Python).
5. Look at the folder: run `git status` (is it a repo?) and list the top level. If it already has a `package.json`, `pyproject.toml` or similar, this is an **existing project**: do not run a generator, only add what is missing.

## Step 1: Show the plan and ask

Before touching anything, show the user one message with:

- **Commands you want to run**, each with one line on what it does. Say clearly that generators and installs download packages from the public registry (npm or PyPI) and run their install scripts.
- **Files you will create**, and any **existing files** that would be affected. You never overwrite an existing file without asking; for files like `.gitignore` and `README.md` you merge.

Then ask: **"Shall I run these commands, would you rather run them yourself, or should I write the files only?"**

- *Run them:* go ahead, one command at a time, showing each result.
- *Run them yourself:* print the commands in a copy-paste block, wait for the user to say they are done, then continue.
- *Files only:* skip generators and installs; write the files; list the commands the user must run later in the final summary.

If the folder is not a git repository, include `git init -b main` in the plan and ask about it explicitly. Never commit, push or create a remote repository in this phase.

## Step 2: Generate the app skeleton (new projects only)

Prefer the official generator for the chosen stack. Generators change their flags between versions, so run `<generator> --help` first and adapt.

| Stack (from stack-defaults) | Official generator |
|---|---|
| Next.js | `npx create-next-app@latest <name>` (has `--yes`, `--skip-install`, `--disable-git`) |
| Astro | `npm create astro@latest <name>` |
| SvelteKit | `npx sv create <name>` |
| Vite (React or other SPA) | `npm create vite@latest <name> -- --template react-ts` |
| Expo (React Native) | `npx create-expo-app@latest <name>` |
| Hono | `npm create hono@latest <name>` |
| WXT browser extension | `npx wxt@latest init <name>` |
| Phaser | `npm create @phaserjs/game@latest` |
| Python app or API (FastAPI) | `uv init --app <name>`, then `uv add "fastapi[standard]"` |
| Python package or CLI | `uv init --package <name>` |
| Data or ML notebook | `uv init <name>`, then `uv add pandas scikit-learn jupyter` |
| No official generator (Fastify, Node CLI, Go, Godot) | Write the minimal files by hand, following the framework's own getting-started guide |

**Generate into a temporary folder, then copy in.** The project folder already holds `docs/`, and some generators refuse a non-empty folder or offer to delete its contents. Never accept an option that removes existing files.

```bash
tmp="$(mktemp -d)"
(cd "$tmp" && npx create-next-app@latest my-app --yes --skip-install --disable-git)
rsync -a --ignore-existing "$tmp/my-app/" ./   # copies without overwriting anything
rm -rf "$tmp"
```

Use the project's real slug (from the PRD) as the folder name so the package name is right. Skip the generator's own install and git steps when it offers flags for that; you install once at the end. After copying, list any files that already existed and were skipped, and merge them by hand (usually `.gitignore` and `README.md`).

## Step 3: Layer the professional files on top

Fill every `{{placeholder}}` with real values from the docs. Leave GitHub Actions expressions such as `${{ github.ref }}` exactly as they are. Remove guidance comments.

| Template | Write to | Notes |
|---|---|---|
| `templates/repo/gitignore-node` or `templates/repo/gitignore-python` | `.gitignore` | Merge with the generator's file: keep its lines, add missing ones. `.env` and `.env.*` must be ignored, `.env.example` must not. |
| `templates/repo/env.example` | `.env.example` | Replace the examples with exactly the variables in the threat model's secrets plan. Names only, no values. Public prefixes only on values that are safe in a browser. |
| `templates/repo/editorconfig` | `.editorconfig` | As is. |
| `templates/repo/ci-node.yml` or `templates/repo/ci-python.yml` | `.github/workflows/ci.yml` | Adjust commands to the package manager. Keep the vibepatrol job unchanged. For other languages (Go, Godot), write the same two-job shape by hand. |
| `templates/repo/PULL_REQUEST_TEMPLATE.md` | `.github/PULL_REQUEST_TEMPLATE.md` | As is. |
| `templates/repo/ISSUE_bug.yml` | `.github/ISSUE_TEMPLATE/bug.yml` | As is. |
| `templates/repo/ISSUE_feature.yml` | `.github/ISSUE_TEMPLATE/feature.yml` | As is. |
| `templates/repo/CONTRIBUTING.md` | `CONTRIBUTING.md` | Real commands and URLs. |
| `templates/repo/SECURITY.md` | `SECURITY.md` | Tell the user to switch on private vulnerability reporting once the repo is on GitHub. |
| `templates/AGENTS.md` | `AGENTS.md` | Real stack, real commands (only ones that work), repo tree, security rules for this stack. |

Then write these directly:

- **`CLAUDE.md`**: the line `@AGENTS.md`, then a blank line and one short note: "Claude Code reads this file. The line above imports AGENTS.md so every coding agent follows the same rules. Add Claude-only notes below."
- **`README.md`**: from the PRD. Project name and one-line description, the problem in two sentences, status ("Planning done, building M0"), the stack table, Getting started (prerequisites, install, copy `.env.example`, dev command), a commands table, links to `docs/HANDBOOK.md` and each phase document, Contributing, Security and Licence sections.
- **`LICENSE`**: ask which one. Offer MIT (default for open source), Apache-2.0, or no licence (all rights reserved: right for private or coursework projects; check the university's rules). Write the standard MIT text with the year and the owner's name. For Apache-2.0, fetch the official text with `gh api licenses/apache-2.0 --jq .body` if `gh` is installed, otherwise tell the user to add it on GitHub (Add file, Create new file, name it `LICENSE`, choose a licence template). For no licence, write no file and say so in the README.
- **`.github/dependabot.yml`**: weekly updates for the package ecosystem (`npm` or `uv`) and for `github-actions`, at most 5 open pull requests each.

## Step 4: Lint, format, typecheck and one passing test

Use the stack defaults unless the generator already set something up (keep what it made; do not add a second linter).

- **TypeScript:** ESLint (usually from the generator) plus Prettier with `eslint-config-prettier`, Vitest for tests. `package.json` scripts: `dev`, `build`, `lint`, `typecheck` (`tsc --noEmit`), `test` (`vitest run`), `format` (`prettier --write .`). Add the dev dependencies with the package manager, never by hand-editing versions.
- **Python:** `uv add --dev ruff mypy pytest`. Configure Ruff, mypy and pytest in `pyproject.toml`. Commands: `uv run ruff check .`, `uv run ruff format .`, `uv run mypy .`, `uv run pytest`.
- **One passing example test** that proves the test setup works without testing features: for an API, a `/health` route returning `{"status": "ok"}` and a test for it; for a web app, a tiny utility (for example `siteConfig` holding the app name from the PRD) and a test for it.
- **The build must pass without real secrets**, because CI has none. Do not read required environment variables at import time in a way that throws during `build`.

## Step 5: vibepatrol

The CI workflow already runs `npx --yes vibepatrol@latest --fail-on high`. Also offer, and only add if the user says yes, a local pre-commit hook at `.git/hooks/pre-commit`:

```sh
#!/bin/sh
# Stops the commit if vibepatrol finds a high or critical problem.
npx --yes vibepatrol@latest --fail-on high --quiet
```

Make it executable with `chmod +x .git/hooks/pre-commit`. Explain that files in `.git/hooks` are local to this machine and not shared through git.

## Step 6: Prove it runs

Run, in order, and show the result of each: install, lint, typecheck, test, build, then `npx --yes vibepatrol@latest`. Briefly start the dev server, confirm it serves (for example with `curl -I http://localhost:3000`), then stop it. If something fails, fix the setup (config, scripts, the example test) and run it again. Do not finish with a failing command, and do not hide a failure: if one cannot be fixed here, say exactly what fails and why.

If the user chose "files only" or "run them yourself", you cannot verify this; say so and list the commands for them.

## Output

In the user's project, new or merged: `README.md`, `LICENSE` (unless none was chosen), `.gitignore`, `.env.example`, `.editorconfig`, lint, format and test config for the stack, one example test, `.github/workflows/ci.yml`, `.github/PULL_REQUEST_TEMPLATE.md`, `.github/ISSUE_TEMPLATE/bug.yml`, `.github/ISSUE_TEMPLATE/feature.yml`, `.github/dependabot.yml`, `CONTRIBUTING.md`, `SECURITY.md`, `AGENTS.md`, `CLAUDE.md`, plus the generator's files. Update `docs/HANDBOOK.md`: set the **Scaffold** row (phase 6) to **Draft** with today's date.

## Done when

- [ ] Nothing was installed or generated without the user's go-ahead, and no existing file was overwritten without asking.
- [ ] Install, lint, typecheck, test and build all pass locally (or the user was told exactly which commands to run).
- [ ] `npx --yes vibepatrol@latest` reports no high or critical findings.
- [ ] `.env` files are ignored, `.env.example` lists every variable with no values, and no secret is in any file.
- [ ] `.github/workflows/ci.yml` runs the same commands as `AGENTS.md`, plus the vibepatrol job.
- [ ] `AGENTS.md` and `README.md` contain real values: no `{{placeholder}}` left anywhere.
- [ ] The stack in `package.json` or `pyproject.toml` matches ARCHITECTURE.md.
- [ ] No feature code was written.

## Hand-off

Show the new file tree (top two levels), then the exact commands that work now, in a copy-paste block:

```bash
<install command>
cp .env.example .env.local   # or .env, whichever your framework reads; then fill in your values
<dev command>
<test command>
<lint command>
```

Mention the two manual steps for later: create the GitHub repository (for example `gh repo create <name> --private --source . --push`, run by the user) and switch on branch protection and private vulnerability reporting. Ask: **"Approve, change something, or skip?"** On approval set the Scaffold row to **Approved** and continue with phase 7 (groundwork-plan) inside `/groundwork`, or suggest it if running alone.

In Express mode inside `/groundwork`, skip the approval question: leave the row at Draft and move on. The orchestrator asks for one approval at the end.
