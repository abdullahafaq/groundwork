---
name: groundwork-map
description: Use when a project's code is growing and an AI agent keeps losing its way, reading the wrong files or breaking rules that only apply to one part of the repo, or when someone says "organise this repo for AI", "map this codebase" or "my repo is a mess". Writes a short AGENTS.md card in each important folder, turns the root AGENTS.md repo map into a table pointing at them, writes numbered playbooks for repeatable jobs, and checks that a fresh agent could find its way from the files alone. Tidy mode audits a messy layout and moves nothing without approval. Runs after groundwork-scaffold or on any repo.
license: MIT
---

# groundwork-map

An agent only knows what it reads. One root `AGENTS.md` suits a small repo; as code grows it cannot hold every folder's rules, so the agent reads everything (slow, loses the thread) or too little (breaks a rule that only applies to `src/db/`). The fix is structure: a short card in each important folder, and a map at the top pointing down to them. The agent reads the root, follows the map to its folder, and loads only that context. Plain files only: no tooling for the user to learn.

## Modes

- **Build** (default): map the layout that exists, or that `docs/architecture/ARCHITECTURE.md` describes. Moves nothing.
- **Tidy** (offer it when Step 1 finds a mess): audit, propose a cleaner layout as a migration table, move files only after approval. See `references/tidy-mode.md`.

Read `docs/HANDBOOK.md` for the explain level if it exists; otherwise assume Beginner and do not create a handbook.

## Step 1: Look before you write

1. Read the root `AGENTS.md`, `README.md`, the architecture doc (if any) and the package manifest.
2. List the folder tree to depth 3, skipping `node_modules`, `.git`, build output, caches and virtual environments. Count files per folder.
3. A folder gets a card when it has a job of its own and rules of its own (`src/db/`, `src/app/api/`, `src/components/`, `tests/`, `docs/`). Containers and folders under about 3 files with no special rules do not. Aim for 3 to 10 cards.
4. Signs of a mess: the same kind of file in several places, source files at the root, folders named `misc`, `stuff`, `new`, `old`, `utils2`, two folders doing one job. Explain briefly and ask: "Map it as it is (Build, recommended unless the mess would mislead an agent) or tidy first (Tidy)?"
5. Tell the user in three lines which folders get a card, which jobs get playbooks, and the mode. Ask "Sound right?" before writing.

## Step 2: Write the folder cards

For each folder write `<folder>/AGENTS.md` from `assets/FOLDER-AGENTS.md`, with real facts from the code, never guesses. A good card is:

- **Short:** 15 to 40 lines. A signpost, not documentation: link to real docs.
- **Local:** only what is true for this folder. Project-wide rules stay in the root file.
- **Specific:** "Every route handler calls `requireUser()` before reading the body", not "follow auth best practices".
- **Connected:** the first line names the parent card, and "Read first" lists the 1 to 3 files that explain the folder.
- **Honest:** leave a section out rather than invent a rule.

For Claude Code, also write `<folder>/CLAUDE.md` containing `@AGENTS.md`. Other agents read `AGENTS.md` directly. At Beginner level add one sentence after the first card: when an AI works in `src/db/` it now reads just the database rules, not the whole project.

## Step 3: The root map

In the root `AGENTS.md`, replace the "Repo map" tree (or add a section) with `## Map`:

```markdown
## Map
Start here, then open the card for the folder you work in. Do not read every card.

| Folder | What lives here | Card |
|---|---|---|
| `src/app/api/` | Server routes. Each checks auth and validates input. | [AGENTS.md](src/app/api/AGENTS.md) |
| `src/db/` | Schema, migrations and access rules. | [AGENTS.md](src/db/AGENTS.md) |

Playbooks for repeatable jobs: [docs/playbooks/](docs/playbooks/).
```

Add this rule to the root file, word for word, so the map stays true: "When you add, move or rename a folder, or change the rules for working in it, update its card and this Map in the same change." Keep the root file near 60 lines.

## Step 4: Playbooks

A playbook is a numbered routine for a job that repeats, where each step ends with a check that catches a wrong turn early. Write 2 to 4 to `docs/playbooks/NN-<job>.md` from `assets/PLAYBOOK.md`. Defaults: add a feature (story to merged PR), fix a bug (reproduce, failing test, fix), change the database (migration, access rules, rollback), release (checks, deploy, smoke test, roll back), add a prompt for AI apps (versioned file, eval case, cost check). Every step names its input, output and check; a step without a check is a finding.

## Step 5: The cold-start check

1. **Script:** from this skill folder run `node scripts/map-check.mjs <project-root>`. It confirms the root has a Map, mapped folders exist with cards, links resolve, cards stay short, playbook steps have checks, and big folders without a card are flagged. Fix every error; warnings need a reason or a fix.
2. **Fresh agent:** if you can start a subagent, give it only the repo and this: "You are new here. Using only the files, answer: (a) where would you add an API route and which rules apply, (b) how do you change the database safely, (c) how do you run the tests, (d) what is the next task?" Otherwise answer yourself and quote the file for each. Any unanswerable question is a gap: fix the card, map or playbook.

## Step 6: Wrap up

Show the tree of what you wrote and the checker result. If `docs/HANDBOOK.md` exists, add "Repo map added" to its change log. Offer, and ask first, to add the checker to CI by copying it into the project's `scripts/`.

## Done when

- [ ] The user approved the folder list (and the migration table in Tidy mode).
- [ ] Every card is 15 to 40 lines, local, specific and points to its parent.
- [ ] The root `AGENTS.md` has a Map and the keep-it-true rule.
- [ ] Every playbook step has an input, output and check; `map-check` reports no errors.
- [ ] A fresh agent (or you, quoting the files) answered all four questions. In Tidy mode, typecheck, lint and tests pass after the moves.

## References

- `references/tidy-mode.md`
- `assets/FOLDER-AGENTS.md`, `assets/PLAYBOOK.md`, `scripts/map-check.mjs`
