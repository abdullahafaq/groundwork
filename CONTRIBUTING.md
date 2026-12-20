# Contributing to groundwork

Better templates, sharper interview questions, new stack defaults, clearer explanations and bug reports are all very welcome. If something in a generated document confused you, that's a bug too: open an issue and say which bit.

By taking part you agree to the [code of conduct](CODE_OF_CONDUCT.md).

## Setup

You need Node 20 or newer, and Claude Code if you want to try your changes. There's nothing to install: the repo has no dependencies.

```bash
git clone https://github.com/abdullahafaq/groundwork.git
cd groundwork
npm run validate
```

`npm run validate` runs [`scripts/validate.mjs`](scripts/validate.mjs), the same checks CI runs on every push:

| Check | What it looks at |
| --- | --- |
| Plugin manifests | `.claude-plugin/plugin.json`, `.claude-plugin/marketplace.json` and `package.json` parse, have the fields Claude Code needs, and agree on name and version. The latest `CHANGELOG.md` entry matches the version too. |
| Skills | Every `skills/<folder>/SKILL.md` has frontmatter that strict YAML parsers accept (no unquoted `: ` inside a value). `name` matches the folder. `description` exists, says when to use the skill, and is 1024 characters or fewer. The README badge and skills table, and `docs/SKILLS.md`, cover every skill. |
| Template paths | Every `templates/...` or `reference/...` path mentioned in a skill, a doc or the README exists. |
| Writing style | No em dashes in any text file. |
| Links | Every relative link and image in a Markdown file resolves, including `#heading` anchors. Files under `templates/` are skipped, because their links point into the user's future project. |

On GitHub, problems also show up as annotations on the pull request. Set `NO_COLOR=1` if you want plain output.

## Trying your changes

Start Claude Code with your local copy loaded as a plugin, from an empty scratch folder:

```bash
mkdir -p /tmp/gw-test && cd /tmp/gw-test
claude --plugin-dir /path/to/your/groundwork
```

Then run `/groundwork` (or a single phase, like `/groundwork-security`). Try it in both Beginner and Experienced explain levels, and in both Guided and Express mode, if your change touches the interview.

## How the repo fits together

| Folder | What lives there |
| --- | --- |
| `skills/` | One folder per skill, each with a `SKILL.md`: the instructions the agent follows. |
| `templates/` | The documents the skills fill in, with `<!-- guidance -->` comments and `{{placeholders}}`. `templates/repo/` holds the scaffold files. |
| `reference/` | Shared knowledge the skills read: stack defaults, the security baseline, the glossary and the interview guide. |
| `examples/studybuddy/` | A complete run, so people can see the output before they try it. |
| `docs/` | Docs for people using groundwork. |

### The output contract

The paths groundwork writes in a user's project (`docs/HANDBOOK.md`, `docs/product/PRD.md`, `docs/design/DESIGN.md`, `docs/architecture/ARCHITECTURE.md`, `docs/architecture/adr/`, `docs/security/THREAT-MODEL.md`, `docs/infra/INFRA.md`, `docs/roadmap/ROADMAP.md`, `AGENTS.md` and `CLAUDE.md`) are a contract. Every skill, the example and the docs rely on them, and the orchestrator reads `docs/HANDBOOK.md` to resume. If you change one, change it everywhere in the same pull request and say so in `CHANGELOG.md`.

### Writing or changing a skill

- Frontmatter has `name` (same as the folder) and `description`, written in the third person and saying **when** to use the skill, for example "Use when starting a new project and there is no PRD yet."
- Write the body as clear, numbered steps for the agent. Keep it focused, roughly 80 to 200 lines.
- End with an **Output** section naming the exact file paths it writes, and a **Done when** checklist.
- Point at templates through the plugin root, like `${CLAUDE_PLUGIN_ROOT}/templates/PRD.md`, and keep the fallback line for agents that don't set that variable.
- Ask one question at a time and always offer a default. See [`reference/interview-guide.md`](reference/interview-guide.md).
- Anything outward-facing (installing packages, `git init`, `gh`) must be asked first. Nothing ever gets pushed.

### Changing a template or the stack defaults

- Keep the `{{placeholders}}` and the "Why pros do this" notes. They're what make the output teach.
- A new stack default in [`reference/stack-defaults.md`](reference/stack-defaults.md) needs the reasons to pick it **and** when not to.
- If a template changes shape, update `examples/studybuddy` so it still matches.

## House style

- Plain words and short sentences. Write for a smart first-year student.
- British spelling: colour, organise, behaviour, licence (the noun).
- No em dashes. Use a colon, comma, full stop or brackets. The validator checks.
- No hype words ("seamless", "supercharge" and friends).
- Every claim must be true of what ships. Don't document a feature that doesn't exist yet.
- Never put anything that looks like a real secret in a file, even in an example. Use obviously fake masked values like `sk-ant-••••••••3f2a`.

## Pull requests

Small and focused is best. Say what changed and why, and how you checked it (the validator, plus a run of the skill you touched). Add a line to the `Unreleased` section of `CHANGELOG.md` for anything a user would notice.
