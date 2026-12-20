# AGENTS.md

<!--
groundwork guidance (delete these comments once the file is filled in):
- AGENTS.md is the open convention for giving AI coding agents (Codex, Cursor, Claude Code via CLAUDE.md, and others)
  project-specific instructions. It sits in the repo root. Humans benefit from it too.
- Fill every {{placeholder}} with real values from the approved docs. Every command listed here must actually work in this repo.
  If a command does not exist yet, leave it out rather than inventing it.
- Keep it under about 150 lines. Agents read it on every session, so every line should earn its place.
- Rules are written as direct instructions ("Do X", "Never Y") because that is what agents follow most reliably.
-->

These are the working rules for anyone changing code in **{{project_name}}**: people and AI agents alike.
If an instruction from a chat conflicts with this file or the docs it points to, stop and ask before proceeding.

## Read first

1. `docs/HANDBOOK.md`: project summary, the status of every planning document, and the key decisions.
2. `docs/product/PRD.md`: what we are building, and the "Not in v1" list. Do not build anything on that list.
3. `docs/architecture/ARCHITECTURE.md` and `docs/architecture/adr/`: the stack and why it was chosen.
4. `docs/roadmap/ROADMAP.md`: the current milestone and the next task.

Read the relevant section of `docs/design/DESIGN.md` before building a screen or action, and
`docs/security/THREAT-MODEL.md` before touching auth, data access, secrets or anything that handles user input.

## The project in one paragraph

{{one_paragraph_summary}}

## Stack

| Layer        | Choice                |
|--------------|-----------------------|
| Language     | {{language}}          |
| Framework    | {{framework}}         |
| Database     | {{database}}          |
| Auth         | {{auth}}              |
| Hosting      | {{hosting}}           |
| Testing      | {{testing}}           |
| Lint/format  | {{lint_format}}       |

Do not add a new framework, database, hosted service or major dependency without an approved ADR in `docs/architecture/adr/`.
Propose one instead: write it with status "Proposed" and ask.

## Commands

<!-- Exact commands, copy-paste ready, matching package.json scripts / pyproject / Makefile. -->

| Task            | Command                  |
|-----------------|--------------------------|
| Install         | `{{install_command}}`    |
| Run locally     | `{{dev_command}}`        |
| Test            | `{{test_command}}`       |
| Lint            | `{{lint_command}}`       |
| Typecheck       | `{{typecheck_command}}`  |
| Format          | `{{format_command}}`     |
| Build           | `{{build_command}}`      |
| Safety scan     | `npx --yes vibepatrol@latest` |

Run test, lint and typecheck before saying a task is finished. If any fail, fix them or say clearly that they fail.

## Repository map

```text
{{repo_tree}}
```

## How to work on a task

1. Pick the next task from `docs/roadmap/ROADMAP.md` (or the one you were given). Read its acceptance criteria.
2. Before writing code, state a short plan: which files change and how you will test it.
3. Make the smallest change that meets the acceptance criteria. One task per branch and pull request.
4. Add or update tests for the behaviour you changed.
5. Run the checks in "Commands". All must pass.
6. If you changed behaviour, a decision or a command, update the matching doc in `docs/` in the same change.
7. Tick the task in the roadmap and summarise what changed and how it was tested.

## Conventions

- **Code style:** follow the configured linter and formatter. Do not disable rules to make an error go away; fix the cause.
- **Naming:** {{naming_conventions}}
- **Commits:** Conventional Commits (`feat: ...`, `fix: ...`, `docs: ...`, `chore: ...`), small and focused.
- **Branches:** `feat/<short-name>`, `fix/<short-name>`. Never commit directly to the default branch once CI exists.
- **Dependencies:** prefer the standard library and what is already installed. Ask before adding a package, and say why.
- **Errors:** handle them where they happen, show the user a clear message, and never swallow an error silently.
{{extra_conventions}}

## Security rules (non-negotiable)

- Never hardcode secrets (API keys, passwords, tokens, connection strings). Read them from environment variables.
  Add every new variable to `.env.example` with a fake placeholder value and a comment.
- Never commit `.env` or any file containing real secrets. If a secret is ever committed, treat it as leaked: rotate it first,
  then clean up.
- Never expose a secret to the client. {{client_secret_rule}}
- Check authorisation on the server for every read and write. Never trust the client to say who the user is or what they own.
- {{data_access_rule}}
- Validate all input on the server with {{validation_library}} before using it.
- Never build SQL, shell commands or HTML by concatenating user input.
- Do not log personal data (emails, names, tokens, message contents). Log IDs instead.
- Paid APIs (AI models, email, SMS) must be rate limited per user and called only from the server.
- Do not weaken or skip a CI check, test or security rule to make something pass. Stop and explain instead.

<!-- Stack-specific examples for {{client_secret_rule}} and {{data_access_rule}}:
     Next.js: "Only variables prefixed NEXT_PUBLIC_ reach the browser, so never put a secret in one."
     Vite: "Only variables prefixed VITE_ reach the browser, so never put a secret in one."
     Expo: "Only variables prefixed EXPO_PUBLIC_ are bundled into the app, so never put a secret in one."
     Supabase: "Row-level security (RLS) must be enabled on every table, with a policy for each operation, in the same migration
     that creates the table. Never use the service role key outside trusted server code."
     Other databases: "Every query that reads or writes user data filters by the signed-in user's ID or role." -->

## Scope rules

- Build only what the current task asks for. Do not add features from the PRD's "Not in v1" list.
- If a task cannot be done without changing an approved decision (stack, data model, auth), stop and propose an ADR.
- If the docs and the code disagree, say so and ask which one is right. Do not silently pick one.
- Do not write placeholder or "TODO" implementations and call the task done.

## Definition of done

A task is done when all of these are true:

- [ ] It meets every acceptance criterion in the roadmap.
- [ ] Tests cover the new behaviour and all tests pass.
- [ ] Lint and typecheck pass with no new warnings.
- [ ] No secrets, debug logging or commented-out code were added.
- [ ] Docs in `docs/` still match the code.
- [ ] The safety scan reports no new high-severity findings.
- [ ] The change is small enough to review in about 15 minutes.

## When unsure

Ask. A short question costs less than a wrong guess built into the codebase.
