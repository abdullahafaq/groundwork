# Contributing to {{project_name}}

Thanks for wanting to help. This guide gets you from a fresh clone to a merged pull request.

## Before you start

- Read [`docs/HANDBOOK.md`](docs/HANDBOOK.md). It links the product brief, design, architecture and roadmap, so you know what we are building and why.
- Look at [`docs/roadmap/ROADMAP.md`](docs/roadmap/ROADMAP.md) or the open issues for something to work on. For anything bigger than a small fix, open an issue first so we can agree on the approach.
- If you use an AI coding assistant, point it at [`AGENTS.md`](AGENTS.md) first. It holds the rules every change must follow.

## Set up

You need {{runtime_requirements}}.

```bash
git clone {{repo_url}}
cd {{repo_dir}}
{{install_command}}
cp .env.example .env.local   # then fill in your own values
{{dev_command}}
```

The app runs at {{local_url}}.

## Everyday commands

| Task | Command |
|---|---|
| Start the dev server | `{{dev_command}}` |
| Run the tests | `{{test_command}}` |
| Lint | `{{lint_command}}` |
| Typecheck | `{{typecheck_command}}` |
| Format | `{{format_command}}` |
| Build | `{{build_command}}` |
| Safety scan | `npx vibepatrol@0.2.3` |

## Making a change

1. Create a branch from `main`: `git switch -c feat/short-name` (or `fix/short-name` for a bug fix).
2. Keep the change small and focused on one thing. Small pull requests get reviewed faster.
3. Add or update tests for any behaviour you change.
4. Run the tests, lint and typecheck locally before pushing.
5. Update the docs if you changed how something works. If you changed an architecture decision, add an ADR in `docs/architecture/adr/`.
6. Open a pull request and fill in the template. CI must be green before merge.

### Commit messages

We use [Conventional Commits](https://www.conventionalcommits.org): a short type, then what the change does, written like a command.

```text
feat: add booking cancellation
fix: stop double bookings on the same slot
docs: explain how to run migrations
chore: update dependencies
```

Keep the first line under about 70 characters. Explain the why in the body if it is not obvious.

## Code style

- Formatting and linting are automatic. If the linter is unhappy, fix the code rather than disabling the rule. If a rule really does not fit, discuss it in the pull request.
- Prefer clear names over comments. Comment the why, not the what.
- Follow the conventions in [`AGENTS.md`](AGENTS.md).

## Security rules

- Never commit secrets. Put them in `.env.local` (git-ignored) and add the variable name, with no value, to `.env.example`.
- Never put a secret behind a public prefix such as `NEXT_PUBLIC_` or `VITE_`.
- Validate all input on the server.
- Found a vulnerability? Do not open a public issue. See [`SECURITY.md`](SECURITY.md).

## Getting help

Open a [discussion or issue]({{repo_url}}/issues) with what you tried and what happened. There are no silly questions.
