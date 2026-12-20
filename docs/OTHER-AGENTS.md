# Using groundwork with other agents

groundwork is built as a Claude Code plugin, but there's nothing Claude-specific inside it. The skills follow the open [Agent Skills](https://agentskills.io) format (a folder with a `SKILL.md` that has a `name` and a `description`), and the templates are plain Markdown. Any agent that can read files and follow instructions can run it.

## How the skills find their templates

Every skill loads templates and reference files like this:

1. from `${CLAUDE_PLUGIN_ROOT}/templates/...` and `${CLAUDE_PLUGIN_ROOT}/reference/...`, which Claude Code sets for plugins;
2. if that variable isn't set, from the `templates/` and `reference/` folders **two levels above the skill's own `SKILL.md`**.

So outside Claude Code, keep the same layout as this repo: a folder holding `skills/`, `templates/` and `reference/` side by side.

```
<somewhere>/
├── skills/
│   ├── groundwork/SKILL.md
│   ├── groundwork-brief/SKILL.md
│   └── ...
├── templates/
└── reference/
```

## Codex

Codex looks for skills in `.agents/skills` inside your project (and the folders above it up to the repo root) and in `~/.agents/skills` for every project. Because of the layout rule above, copy `templates/` and `reference/` into the `.agents` folder next to `skills/`.

**For every project** (user level):

```bash
git clone https://github.com/abdullahafaq/groundwork.git ~/groundwork
mkdir -p ~/.agents/skills
cp -R ~/groundwork/skills/* ~/.agents/skills/
cp -R ~/groundwork/templates ~/groundwork/reference ~/.agents/
```

**For one project only**, run the same commands from the project root with `.agents` instead of `~/.agents`.

Then start Codex in your project folder and either type `$groundwork` (or pick it from `/skills`), or just describe what you want ("I have an app idea, help me start it properly") and let Codex pick the skill from its description.

To update later, `git pull` in `~/groundwork` and run the copy commands again.

> [!NOTE]
> `~/.agents/` will then contain folders called `templates/` and `reference/`. If you'd rather not, export `CLAUDE_PLUGIN_ROOT=$HOME/groundwork` in your shell profile instead of copying those two folders. The skills look in `${CLAUDE_PLUGIN_ROOT}` first, so an agent that inherits your shell's environment finds the templates there.

## Cursor, Gemini CLI and other agents

If your agent supports Agent Skills, install the folders the way its docs describe, keeping the layout above.

If it doesn't, you can still run groundwork by pointing the agent at the orchestrator. Clone the repo somewhere:

```bash
git clone https://github.com/abdullahafaq/groundwork.git ~/groundwork
```

then open your project in the agent and send:

```
Read ~/groundwork/skills/groundwork/SKILL.md and follow it for this project.
groundwork's templates and reference files are in ~/groundwork. When it says to
run another groundwork skill, read ~/groundwork/skills/<that-skill>/SKILL.md.
```

Single phases work the same way. For a threat model on its own, point it at `skills/groundwork-security/SKILL.md`.

## AGENTS.md works everywhere

Whichever agent runs groundwork, the result is the same files. The scaffold phase writes `AGENTS.md`, which Codex, Cursor and many other agents read automatically, plus a `CLAUDE.md` that imports it for Claude Code. So you can plan with one agent and build with another, and both follow the same rules.

## Something not working?

Agent support for skills is changing quickly. If the steps above don't match what your agent does today, please [open an issue](https://github.com/abdullahafaq/groundwork/issues/new/choose) with the agent and version, and I'll update this page.
