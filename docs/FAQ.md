# FAQ

## The basics

### What is groundwork, in one line?

A set of skills for your coding agent that runs a project's "day zero" with you: it interviews you, writes the planning documents a professional team would write, sets up the repo, and leaves rules so the AI sticks to the plan afterwards.

### Who is it for?

Students, people new to coding, and anyone coming to software through AI tools who wants to start a project properly. Experienced developers use it too, as a fast way to get the boring-but-important setup done. Pick the **Experienced** explain level and it stays out of your way.

### Does it write my app for me?

No, on purpose. It stops at a healthy, runnable skeleton (it installs, lints, tests and builds) and a roadmap. Then it gives you the first task and the exact prompt to start it. Writing the features is the next step, and now your agent has a brief, a design and rules to follow instead of guessing.

### I don't know what a PRD, an ADR or a threat model is. Can I still use it?

Yes, that's the point. At the **Beginner** explain level every term is explained in a few words the first time it comes up, each step starts with one sentence on why it matters, and the documents stay short and plain. There's also a [glossary](../shared/reference/glossary.md).

### What if I don't know the answer to a question?

Say "I don't know" or "default". Every question comes with a recommended option and a reason, and groundwork takes it, says so, and writes it down under "Assumptions to check" so you can revisit it later.

### Does it work with specstarter?

Yes. If a specstarter `SPEC.md` is in the folder, the brief phase imports it instead of asking the same questions again. Save the download as `SPEC.md`. specstarter's `AGENTS.md` and T1, T2 plan are merged and replaced by groundwork's `AGENTS.md` and its `ROADMAP.md` (M0.1 first), so follow the roadmap.

### How long does it take?

It depends on how much you want to discuss. **Express** mode asks only the questions it really can't answer for you and makes reasonable assumptions for the rest, so it's the quickest. **Guided** mode stops after every phase for your approval, which takes longer but teaches more.

## Using it

### Can I use it on a project I've already started?

Yes. Run `/groundwork` in the repo. It reads what's there, sums it up, and documents and plans around it without overwriting your files unless you say so. If you already have some docs, run `/groundwork-review` first for a list of gaps.

### Can I run just one part, like the threat model?

Yes. Every phase is its own skill, for example `/groundwork-security` or `/groundwork-infra`. Each one reads whatever earlier documents exist, and if something it needs is missing it tells you and offers to run that phase first. See [Skills](SKILLS.md).

### I closed the chat halfway through. Have I lost everything?

No. Progress is saved in `docs/HANDBOOK.md` in your project. Run `/groundwork` in the same folder and it picks up at the first phase that isn't approved yet.

### I changed my mind about something from an earlier phase.

Just say so. groundwork updates every document the change affects, sets them back to Draft, and if it's an architecture change it adds a new ADR (and marks the old one as superseded) so the history of the decision is kept.

### Which stacks does it know?

It has defaults for web apps, static sites, APIs, mobile apps, CLIs, AI apps, browser extensions, data notebooks and games, in `shared/reference/stack-defaults.md`. They're deliberately "boring": proven tools with good docs and free tiers. If you want something else, say so and it will use it and write the trade-offs down honestly. Teams can change the defaults: see [Customising](CUSTOMISING.md).

### Can I see an example first?

Yes. [examples/studybuddy](../examples/studybuddy/) is a complete run for a study-room booking app for uni students, built on Next.js, Supabase and Vercel.

## Safety and cost

### Will it run commands or install things without asking?

It asks before running any installer or project generator, before `git init`, before creating GitHub issues with `gh`, and before overwriting a file that already exists. It never commits and never pushes. Your agent's own permission prompts still apply on top of that.

### Will it put my API keys anywhere?

No. groundwork never writes a real secret into a file. Secrets go in `.env` (which the scaffold git-ignores), `.env.example` only has placeholders, and `AGENTS.md` tells every future agent the same rules. The scaffold also adds [vibepatrol](https://github.com/abdullahafaq/vibepatrol) to CI to catch leaked keys and similar mistakes.

### Does it send my idea anywhere?

groundwork itself has no server and sends nothing anywhere. Your conversation goes wherever your coding agent normally sends it, the same as any other chat with that agent.

### What does it cost?

groundwork is free and MIT licensed. It runs inside your agent, so it uses your normal agent usage. The infra phase also estimates what your *project* will cost to host at 0, 100 and 10,000 users, and plans spend caps and billing alerts for every paid service (the roadmap makes setting them up an M0 task) so a surprise bill can't happen quietly.

## Other agents

### Which agents does it work in?

Claude Code, Codex, GitHub Copilot CLI, Gemini CLI, Grok Build, Antigravity and OpenCode, plus about 78 more through `npx skills add abdullahafaq/groundwork`. The skills use the open Agent Skills format. See [Install](INSTALL.md) for each route and which have been checked.

### What's the `AGENTS.md` it writes?

A plain-language rulebook for any AI agent working in your repo: read the handbook first, here's the stack, here are the commands, here are the conventions and security rules, here's what "done" means. Many agents read `AGENTS.md` automatically, and the `CLAUDE.md` groundwork writes makes Claude Code load it too.

## Something else?

[Open an issue](https://github.com/abdullahafaq/groundwork/issues/new/choose). If you were confused by something, that's worth reporting too: groundwork is meant to be clear to someone on their first project.
