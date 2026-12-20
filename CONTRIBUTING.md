# Contributing to groundwork

Better templates, sharper interview questions, new stack defaults, clearer explanations and bug reports are all very welcome. If something in a generated document confused you, that's a bug too: open an issue and say which bit.

By taking part you agree to the [code of conduct](CODE_OF_CONDUCT.md).

## Setup

You need Node 20 or newer (Node 22.20 or newer for `npx skills`). There are no dependencies to install.

```bash
git clone https://github.com/abdullahafaq/groundwork.git
cd groundwork
npm run sync:check
npm run validate
```

| Script | What it does |
| --- | --- |
| `npm run sync` | Copies the sources in `shared/` into each skill's `references/` and `assets/`. |
| `npm run sync:check` | Fails if any copy differs from its source. |
| `npm run validate` | Checks manifests, skill frontmatter, relative paths, house style and links. |

CI runs all three (`npm run validate` includes the version and vibepatrol pin checks), plus `npx skills add ./ --list`. On GitHub, problems show as annotations on the pull request.

## Versions

Every manifest that carries a version must match: `package.json`, `plugin.json`, `.claude-plugin/plugin.json`, `.cursor-plugin/plugin.json`, `gemini-extension.json` and the plugin entry in `.github/plugin/marketplace.json`. Bump them together, add a `CHANGELOG.md` entry, and CI checks they agree.

## Trying your changes

Load your local copy in the agent you use, from an empty scratch folder. In Claude Code:

```bash
mkdir -p /tmp/gw-test && cd /tmp/gw-test
claude --plugin-dir /path/to/your/groundwork
```

Then run the `groundwork` skill, or a single phase. Try Quick and Full depth, and Guided and Express mode, if your change touches the interview. For other agents, copy `skills/*` into `.agents/skills/` as described in [docs/INSTALL.md](docs/INSTALL.md).

## How the repo fits together

| Folder | What lives there |
| --- | --- |
| `skills/` | One self-contained folder per skill: `SKILL.md`, `references/`, `assets/`. Relative paths only. |
| `shared/` | The single source for material used by several skills (templates, stack defaults, the security baseline, the glossary, the interview guide). |
| `scripts/` | The sync and validate scripts. |
| `examples/studybuddy/` | A complete run, so people can see the output before they try it. |
| `docs/` | Docs for people using groundwork. |
| Root manifests | `plugin.json`, `.claude-plugin/`, `.cursor-plugin/`, `.agents/plugins/`, `.github/plugin/` and `gemini-extension.json` package the skills for each agent. |

Edit `shared/`, not the copies inside `skills/`, then run `npm run sync` and commit both.

### The output contract

The paths groundwork writes in a user's project (`docs/HANDBOOK.md`, `docs/product/PRD.md`, `docs/design/DESIGN.md`, `docs/architecture/ARCHITECTURE.md`, `docs/architecture/adr/`, `docs/security/THREAT-MODEL.md`, `docs/infra/INFRA.md`, `docs/roadmap/ROADMAP.md`, `AGENTS.md` and `CLAUDE.md`) are a contract. Every skill, the example and the docs rely on them, and the orchestrator reads `docs/HANDBOOK.md` to resume. If you change one, change it everywhere in the same pull request and say so in `CHANGELOG.md`.

### Writing or changing a skill

- Frontmatter has `name` (same as the folder) and `description`, written in the third person and saying **when** to use the skill, for example "Use when starting a new project and there is no PRD yet."
- Write the body as clear, numbered steps for the agent. Keep it focused: the current skills run from about 60 to 90 lines.
- Name the exact file paths the skill writes in the body (the step that writes them), and end with a **Done when** checklist and a **References** list. Section names vary by skill, for example **Before you start**, **Step 1** or **Write it**.
- Use relative paths inside the skill folder (for example `assets/PRD.md`). Never depend on an agent-specific variable.
- Ask one question at a time and always offer a default. See `shared/reference/interview-guide.md`.
- Anything outward-facing (installing packages, `git init`, `gh`) must be asked first. Nothing ever gets pushed.

### Changing a template or the stack defaults

- Keep the `{{placeholders}}`, and keep templates lean: no `<!-- -->` guidance comments (the validator rejects them). Guidance belongs in the skill.
- A new stack default in `shared/reference/stack-defaults.md` needs the reasons to pick it **and** when not to.
- If a template changes shape, update `examples/studybuddy` so it still matches.

## House style

- Plain words and short sentences. Write for a smart first-year student.
- British spelling: colour, organise, behaviour, licence (the noun).
- No em or en dashes. Use a colon, comma, full stop or brackets. The validator checks.
- No hype words ("seamless", "supercharge" and friends).
- Every claim must be true of what ships. Don't document a feature that doesn't exist yet.
- Never put anything that looks like a real secret in a file, even in an example. Use obviously fake masked values like `sk-ant-••••••••3f2a`.

## Pull requests

Small and focused is best. Say what changed and why, and how you checked it (the validator, plus a run of the skill you touched). Add a line to the `Unreleased` section of `CHANGELOG.md` for anything a user would notice.
