# Install

groundwork is a bundle of ten [Agent Skills](https://agentskills.io): folders with a `SKILL.md`, each self-contained. This repo is packaged so most coding agents can install it directly from GitHub. Pick your agent below.

| Agent | Command or route | Status |
| --- | --- | --- |
| [Claude Code](#claude-code) | `/plugin marketplace add abdullahafaq/groundwork` | Packaged, validated with `claude plugin validate` |
| [Codex](#codex) | `codex plugin marketplace add abdullahafaq/groundwork` | Packaged, not tested end to end here |
| [Grok Build](#grok-build) | Customize, then Plugins | Packaged, not tested end to end here |
| [GitHub Copilot CLI](#github-copilot) | `copilot plugin marketplace add abdullahafaq/groundwork` | Packaged, not tested end to end here |
| [Antigravity](#antigravity) | `agy plugin install https://github.com/abdullahafaq/groundwork` | Skill discovery not fully confirmed, skills folder route documented |
| [Gemini CLI](#gemini-cli) | `gemini extensions install https://github.com/abdullahafaq/groundwork` | Packaged, not tested end to end here |
| [OpenCode and others](#opencode-and-other-agents) | `npx skills add abdullahafaq/groundwork` | The `--list` step is checked in CI |
| [Manual](#manual) | Copy `skills/*` into `.agents/skills/` | Works anywhere skills are read |

"Not tested end to end here" means the manifest follows the agent's documented format, but the install was not run in that agent. If something does not match what your agent does today, please [open an issue](https://github.com/abdullahafaq/groundwork/issues/new/choose) with the agent and version.

## How the packaging works

| File | Read by |
| --- | --- |
| `plugin.json` (Agent Plugins 1.0) | Codex, GitHub Copilot CLI, Grok Build, Antigravity |
| `.claude-plugin/plugin.json` and `.claude-plugin/marketplace.json` | Claude Code (Codex also reads the marketplace file) |
| `.agents/plugins/marketplace.json` | Codex |
| `.github/plugin/marketplace.json` | GitHub Copilot CLI |
| `.cursor-plugin/plugin.json` | Grok Build (formerly Cursor) |
| `gemini-extension.json` | Gemini CLI |
| `skills/<name>/SKILL.md` | Every agent. Skills are discovered from this folder. |

Every skill folder holds everything it needs (`SKILL.md`, `references/`, `assets/`) and uses relative paths only, so a skill still works when it is copied on its own.

## Claude Code

```
/plugin marketplace add abdullahafaq/groundwork
/plugin install groundwork@groundwork
```

Skills appear namespaced, for example `/groundwork:groundwork` and `/groundwork:groundwork-brief`. You can also describe what you want in plain words.

To try a local copy without installing: `claude --plugin-dir /path/to/groundwork`.

## Codex

```
codex plugin marketplace add abdullahafaq/groundwork
```

Then open `/plugins` in Codex and install groundwork. Codex reads the root `plugin.json` and `.agents/plugins/marketplace.json` (it also understands `.claude-plugin/marketplace.json`). Call a skill with `$groundwork`, or just describe what you want.

## Grok Build

Open **Customize**, then **Plugins**, and add `https://github.com/abdullahafaq/groundwork`. The root `plugin.json` and `.cursor-plugin/plugin.json` are both present. No install command is documented for this agent.

To test a local copy, copy the repo to `~/.cursor/plugins/local/groundwork`.

## GitHub Copilot

```
copilot plugin marketplace add abdullahafaq/groundwork
copilot plugin install groundwork@groundwork
```

## Antigravity

```
agy plugin install https://github.com/abdullahafaq/groundwork
```

Whether Antigravity discovers the `skills/` folder from a plugin install is not fully confirmed. If the skills do not show up, use the skills folder route instead. Copy the skills into `.agents/skills/` in your project, or `~/.agents/skills/` for every project:

```bash
git clone https://github.com/abdullahafaq/groundwork.git
mkdir -p .agents/skills
cp -R groundwork/skills/* .agents/skills/
```

## Gemini CLI

```
gemini extensions install https://github.com/abdullahafaq/groundwork
```

The extension is declared in `gemini-extension.json` and the skills in `skills/` are discovered automatically. To install a single skill instead:

```
gemini skills install https://github.com/abdullahafaq/groundwork.git --path skills/groundwork-security --consent
```

Pick a phase skill that works on its own, like `groundwork-security`, `groundwork-review` or `groundwork-map`. Do not pick `skills/groundwork` alone: it is the orchestrator and hands each phase to the sibling `groundwork-*` skills, so it needs them installed too. Repeat with another `--path` for each skill you want. The extension is simpler.

## OpenCode and other agents

The [skills CLI](https://github.com/vercel-labs/skills) installs every skill into `.agents/skills` and links it into the agents it finds on your machine (about 78 are supported). It needs Node 22.20 or newer.

```
npx skills add abdullahafaq/groundwork
```

Useful flags: `-g` installs globally, `-a <agent>` targets one agent, `-s <skill>` picks one skill, `-y` skips the prompts. To see what is available without installing, run `npx skills add abdullahafaq/groundwork --list`.

## Manual

Each skill is self-contained, so copying is enough. For one project:

```bash
git clone https://github.com/abdullahafaq/groundwork.git
mkdir -p .agents/skills
cp -R groundwork/skills/* .agents/skills/
```

For every project, copy into `~/.agents/skills/` instead. If your agent reads skills from a different folder, copy them there.

## Use it

Start your agent in an empty folder (or a repo with no docs) and say:

```
I have an app idea, help me start it properly
```

or run the `groundwork` skill. It asks for the idea, the depth (Quick, Standard or Full), the mode (Guided or Express) and the explain level (Beginner or Experienced), then runs the phases. See [How it works](HOW-IT-WORKS.md).

## Update

The update and uninstall commands below follow each agent's documentation and have not been run here. Treat them as unverified.

| Route | How |
| --- | --- |
| Claude Code | `/plugin marketplace update groundwork`, then update the plugin from `/plugin`. |
| Codex, Copilot, Gemini, Antigravity | Re-run the install command, or use the agent's plugin or extension update command. |
| `npx skills` | `npx skills update`, or re-run `npx skills add abdullahafaq/groundwork`. |
| Manual | `git pull` in your clone, then copy `skills/*` again. |

## Uninstall

| Route | How |
| --- | --- |
| Claude Code | `/plugin uninstall groundwork@groundwork` |
| Codex, Copilot, Gemini, Antigravity | Use the agent's plugin or extension remove command. |
| `npx skills` | `npx skills remove` and choose groundwork skills. |
| Manual | Delete the `groundwork*` folders from `.agents/skills/`. |

Documents groundwork wrote into your projects are yours and are not touched.

## Troubleshooting

- **Skills do not appear.** Restart the agent session after installing. Many agents scan skills only at startup.
- **Slash command name clashes.** Use the full form, for example `/groundwork:groundwork-brief` in Claude Code.
- **`npx skills` fails with a Node error.** It needs Node 22.20 or newer. Check with `node -v`.
- **Antigravity shows no skills.** Use the skills folder route above.
- **A skill says a file is missing.** The skill folder was copied without its `references/` or `assets/`. Copy the whole folder.
- **Still stuck.** [Open an issue](https://github.com/abdullahafaq/groundwork/issues/new/choose) with your agent, its version and what you ran.
