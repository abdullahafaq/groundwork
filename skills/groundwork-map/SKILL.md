---
name: groundwork-map
description: Use when a project's code is growing and an AI agent keeps losing its way, reading the wrong files or breaking rules that only apply to one part of the repo, or when someone says "organise this repo for AI", "map this codebase", "my repo is a mess" or "make this easier for agents". Writes a short AGENTS.md card in each important folder, a Map section in the root AGENTS.md that points to them, and numbered playbooks for repeatable jobs, then checks a fresh agent could find its way from the files alone. In Tidy mode it audits a messy repo and proposes a cleaner layout, moving nothing without approval. Runs after /groundwork-scaffold or on any existing repo.
---

# groundwork-map (a map of the repo for agents and people)

An AI agent only knows what it reads. In a small repo, one root `AGENTS.md` is enough. As the code grows, one file can't hold
every folder's rules, so the agent either reads everything (slow, and it loses the thread) or reads too little (and breaks a rule
that only applies to `src/db/`). The fix is structure: a short card in each important folder that says what lives there and the
rules for working in it, and a map at the top that points down to the cards. The agent reads the root, follows the map to the
folder it needs, and loads only that context. A person new to the project can do exactly the same.

Do this in plain files only. No scripts the project must run, no tooling the user has to learn.

**Finding plugin files.** Templates and scripts live under `${CLAUDE_PLUGIN_ROOT}`. If that variable is not set, the templates
and scripts folders sit two levels above this SKILL.md.

## Modes

- **Build** (default for a groundwork project or a fresh repo): map the layout that already exists or that
  `docs/architecture/ARCHITECTURE.md` describes. Moves nothing.
- **Tidy** (offer it when Step 1 finds a messy repo): audit the layout, propose a cleaner one as a migration table, and move files
  only after the user approves the table.

Read `docs/HANDBOOK.md` if it exists, for the explain level (Beginner or Experienced). If there's no handbook, use Beginner and
don't create one: this skill works on any repo.

## Step 1: Look before you write

1. Read the root `AGENTS.md`, `README.md`, `docs/architecture/ARCHITECTURE.md` (if any) and the package manifest.
2. List the folder tree to depth 3, skipping `node_modules`, `.git`, build output, caches and virtual environments. Count files per
   folder.
3. Decide which folders deserve a card. A folder gets a card when it has a **job of its own** and **rules of its own**: for
   example `src/db/` (migrations, access rules), `src/app/api/` (auth checks, validation), `src/components/` (design system rules),
   `tests/`, `docs/`. Folders that are just containers, or hold under about 3 files with no special rules, don't.
   Aim for 3 to 10 cards. More than that usually means cards in folders that don't need them.
4. Signs the repo needs Tidy mode: the same kind of file in several places, source files at the root, folders named `misc`,
   `stuff`, `new`, `old`, `utils2`, test files mixed into source with no pattern, or two folders doing the same job. If you see
   these, explain them in one or two lines and ask: "Map it as it is (Build), or tidy the layout first (Tidy)?" Recommend Build
   unless the mess would actively mislead an agent.
5. Tell the user in three lines: which folders will get a card, which repeatable jobs you'll write playbooks for, and the mode.
   Ask "Sound right?" before writing anything.

## Step 2 (Tidy mode only): Propose, then move

1. Write a migration table in the chat: `current path | new path | why`. Group by folder. Never move: config files the tooling
   expects at the root, anything in `.github/`, migrations that have already run, or public URLs that other sites may link to.
2. For each move, find what points at the file (imports, config paths, docs links, CI paths) and list them under the table.
3. Ask: "Approve the whole table, change some rows, or skip the tidy?" Move nothing without a yes.
4. After a yes: use `git mv` if the repo uses git, so history follows the file. Update every reference you found. Then run the
   project's typecheck, lint and tests (from `AGENTS.md`). If something breaks, fix it or undo that move and tell the user.
5. Record the change in an ADR if the project has `docs/architecture/adr/` (title: "Reorganise the repo layout").

## Step 3: Write the folder cards

For each chosen folder, write `<folder>/AGENTS.md` from `${CLAUDE_PLUGIN_ROOT}/templates/FOLDER-AGENTS.md`. Fill every section
with real facts from the code, not guesses. Rules for a good card:

- **Short.** 15 to 40 lines. A card is a signpost, not documentation. Link to the real docs instead of repeating them.
- **Local.** Only what's true for this folder. Project-wide rules stay in the root `AGENTS.md`.
- **Specific.** "Every route handler calls `requireUser()` before reading the body" beats "follow auth best practices".
- **Pointing up and down.** The first line names the parent card (or the root). "Read first" lists the 1 to 3 files that explain
  the folder best.
- **Honest.** If you don't know a rule, leave the section out rather than inventing one.

If the project uses Claude Code, also write a one-line `<folder>/CLAUDE.md` containing `@AGENTS.md`, so Claude Code loads the card
when it works in that folder. Other agents (Codex, Cursor and others that read `AGENTS.md`) need nothing extra.

At the Beginner level, add one sentence to the chat after the first card: "Each folder now has a card. When an AI works in
`src/db/`, it reads that card and gets just the rules for the database, not the whole project."

## Step 4: Add the Map to the root AGENTS.md

Add (or update) a `## Map` section near the top of the root `AGENTS.md`:

```markdown
## Map

Start here, then open the card for the folder you're working in. Don't read every card.

| Folder | What lives here | Card |
| --- | --- | --- |
| `src/app/api/` | Server routes. Every one checks auth and validates input. | [AGENTS.md](src/app/api/AGENTS.md) |
| `src/db/` | Schema, migrations and access rules. | [AGENTS.md](src/db/AGENTS.md) |

Playbooks for repeatable jobs: [docs/playbooks/](docs/playbooks/).
```

Then add this rule to the root file's rules section, word for word, so the map stays true:

> When you add, move or rename a folder, or change the rules for working in it, update its card and this Map in the same change.

## Step 5: Write playbooks for repeatable jobs

A playbook is a numbered list of steps for a job that comes up again and again, where each step ends with a check. The check
catches a wrong turn before the next step builds on it. Write each one to `docs/playbooks/NN-<job>.md` from
`${CLAUDE_PLUGIN_ROOT}/templates/PLAYBOOK.md`, numbered in the order a newcomer would meet them.

Pick 2 to 4 jobs that this project will actually repeat. Good defaults by stack:

- Any app: `01-add-a-feature.md` (story to merged PR), `02-fix-a-bug.md` (reproduce, failing test, fix, check).
- With a database: `03-change-the-database.md` (migration, access rules such as RLS, types, rollback).
- With deploys: `04-release.md` (checks, deploy, smoke test, roll back).
- AI apps: `add-a-prompt.md` (versioned prompt, eval case, cost check).

Every step must name its **input** (what it reads), its **output** (what it changes) and its **check** (a command to run, a thing
a person looks at, or a question to answer). A step without a check is a finding in Step 6.

## Step 6: The cold-start check

The map works only if an agent with no memory can find its way from the files alone. Check that in two parts.

1. **Script.** Run the checker from the project root:

   ```bash
   node "${CLAUDE_PLUGIN_ROOT}/scripts/map-check.mjs"
   ```

   It confirms the root `AGENTS.md` has a Map, every mapped folder exists and has a card, every link in the cards resolves, cards
   stay short, playbook steps each have a check, and big folders without a card are flagged. Fix every error. Warnings need a
   reason or a fix.
2. **Fresh agent.** If you can start a subagent, give it only this, with no other context: "You are new to this repo. Using only
   the files, answer: (a) where would you add a new API route and which rules apply there, (b) how do you change the database
   safely, (c) how do you run the tests, (d) what's the next task?" If you can't start one, answer the same four questions
   yourself using only what the files say, and quote the file for each answer. Any question that can't be answered from the files
   is a gap: fix the card, map or playbook that should have answered it.

## Step 7: Wrap up

1. Show the user the tree of what you wrote (cards, root Map, playbooks) and the checker's result.
2. If `docs/HANDBOOK.md` exists, add a line under its decisions or notes: "Repo map added: root AGENTS.md links to folder cards
   and docs/playbooks/."
3. Offer, and ask first: add the checker to CI so the map can't drift (a step that runs
   `node scripts/map-check.mjs` after copying the script into the project's `scripts/` folder).

## Output

- `<folder>/AGENTS.md` for each mapped folder (and `<folder>/CLAUDE.md` with `@AGENTS.md` for Claude Code users)
- A `## Map` section and the keep-it-true rule in the root `AGENTS.md`
- `docs/playbooks/NN-<job>.md`, 2 to 4 of them
- In Tidy mode: moved files with updated references, and an ADR if the project keeps them

## Done when

- [ ] The user approved the list of folders (and the migration table, in Tidy mode)
- [ ] Every card is 15 to 40 lines, local, specific, and points up to its parent
- [ ] The root `AGENTS.md` has a Map and the keep-it-true rule
- [ ] Every playbook step has an input, an output and a check
- [ ] `map-check.mjs` reports no errors
- [ ] A fresh agent (or you, quoting only the files) answered all four cold-start questions
- [ ] In Tidy mode: typecheck, lint and tests pass after the moves
