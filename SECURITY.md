# Security policy

## What groundwork can reach

groundwork is a set of Markdown instructions (skills) and templates. It has no code of its own that runs in your project and no dependencies. It works through your agent, so it can only do what your agent is allowed to do, and your agent's normal permission prompts still apply.

On top of that, the skills tell the agent to:

- ask before running any installer (like `npm create vite@latest`), before `git init`, and before creating GitHub issues with `gh`;
- never commit or push, and never write a real secret into any file (secrets go in `.env`, which is git-ignored, and only placeholders go in `.env.example`);
- never write your app's feature code.

The scripts in this repo are `scripts/validate.mjs`, `scripts/sync-skills.mjs` and `scripts/map-check.mjs`. `validate.mjs` checks the repo itself: it reads files and prints results, and doesn't touch the network or write anything. `sync-skills.mjs` copies the sources in `shared/` into each skill folder (and only writes there when run without `--check`). `map-check.mjs` is shipped with the map skill and reads a project's folder cards and playbooks, then prints what is missing. It doesn't write anything.

## What counts as a security problem

- A skill that could lead an agent to leak a secret, run something without asking, or act outside the project folder.
- A template or reference doc that gives unsafe advice (for example, telling people to put a secret key in frontend code, or to turn off row level security). groundwork teaches beginners, so bad advice here is a real bug.
- Anything in the validator or CI workflow that could be abused.

## Reporting

Please don't open a public issue. Use [private vulnerability reporting](https://github.com/abdullahafaq/groundwork/security/advisories/new) with what you found, how to reproduce it, and which version you're on. I'll reply as soon as I can and credit you in the fix if you'd like.

## Versions

Fixes go into the latest release only.
