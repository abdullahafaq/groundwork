# AGENTS.md

Working rules for {{project_name}}: {{one_line_description}}
If a chat message conflicts with this file or the docs, stop and ask.

## Read first
1. `docs/product/PRD.md`: what we build, and the "Not in v1" list. Do not build those.
2. `docs/architecture/ARCHITECTURE.md` (if it exists) and `adr/`: the stack and why.
3. `docs/roadmap/ROADMAP.md`: the current milestone and your task.
Before a screen or action read `docs/design/DESIGN.md`. Before auth, data or secrets read `docs/security/THREAT-MODEL.md`.

## Stack
{{stack_one_line}}
No new framework, database, service or big dependency without an ADR. Propose one and ask.

## Commands
| Task | Command |
|---|---|
| Install | `{{install_command}}` |
| Run | `{{dev_command}}` |
| Test | `{{test_command}}` |
| Lint | `{{lint_command}}` |
| Typecheck | `{{typecheck_command}}` |
| Build | `{{build_command}}` |
| Safety scan | `npx --yes vibepatrol@0.2.2` |

## Repo map
```text
{{repo_tree}}
```

## How to work
Read the task's Goal, Context, Constraints and Done when. Say which files you will change and how you will test it. Make the smallest change that meets Done when: one task, one branch. Run lint, typecheck, tests and the app; all must pass. Update any doc the change makes wrong.

## Conventions
- Follow the linter. Fix the cause of an error; never disable the rule.
- {{naming_and_style_rules}}
- Conventional Commits. Never commit to the default branch directly.
- Ask before adding a package, and say why.

## Security rules
- Never hardcode secrets or commit `.env` files. Add each new variable to `.env.example` with no value. If a secret leaks, rotate it first.
- {{client_secret_rule}}
- {{data_access_rule}}
- Check the user on the server for every read and write. Validate input with {{validation_library}}.
- Never build SQL, shell or HTML from user input. Never log personal data.
- Call paid APIs from the server only, with a per-user limit.

## Scope
Build only what the task asks. A change to stack, data model or auth needs an ADR first. If docs and code disagree, say so and ask.

## Done means
Done when passes, lint, typecheck and tests are green, no secrets or debug code, docs match, diff reviewable in about five minutes.

## When unsure
Ask. A short question costs less than a wrong guess.
