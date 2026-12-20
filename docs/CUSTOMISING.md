# Customising

Everything groundwork writes comes from plain Markdown files in this repo. Change them and you change the output. The only tooling is a small sync script.

> [!IMPORTANT]
> Edit the sources in `shared/`, not the copies inside `skills/<name>/references/` or `assets/`. Then run `npm run sync` and commit both. CI runs `npm run sync:check` and fails if a copy has drifted.

Common reasons to customise:

- your team always uses a particular stack, and you're tired of saying so;
- your uni course wants a PRD with specific sections, or a marking rubric built in;
- your company has security rules every project must follow;
- you'd like the documents in a different shape, or in another language.

## Make your own copy

1. Fork [abdullahafaq/groundwork](https://github.com/abdullahafaq/groundwork) on GitHub (or clone it and push it to your own repo).
2. Make your changes (see below).
3. Run `npm run sync` to copy `shared/` into the skills, then `npm run sync:check` and `npm run validate`. You need Node 20 or newer and nothing else.
4. Install your fork instead of the original. For example, in Claude Code:

   ```
   /plugin marketplace add your-name/your-fork
   /plugin install groundwork@groundwork
   ```

   The part after `@` is the marketplace name from your fork's `.claude-plugin/marketplace.json`. If you rename the marketplace there, use the new name.

While you're editing, you can load your local copy without installing anything:

```bash
claude --plugin-dir /path/to/your/groundwork
```

## Change the templates

The document templates are sources in `shared/` and are copied into the skills that use them. One file per document:

| Template | Becomes |
| --- | --- |
| `shared/templates/PRD.md` | `docs/product/PRD.md` |
| `shared/templates/DESIGN.md` | `docs/design/DESIGN.md` |
| `shared/templates/ARCHITECTURE.md` | `docs/architecture/ARCHITECTURE.md` |
| `shared/templates/ADR.md` | every ADR in `docs/architecture/adr/` |
| `shared/templates/THREAT-MODEL.md` | `docs/security/THREAT-MODEL.md` |
| `shared/templates/INFRA.md` | `docs/infra/INFRA.md` |
| `shared/templates/ROADMAP.md` | `docs/roadmap/ROADMAP.md` |
| `shared/templates/HANDBOOK.md` | `docs/HANDBOOK.md` |
| `shared/templates/AGENTS.md` | `AGENTS.md` |
| `shared/templates/repo/` | the scaffold files: CI workflows, issue forms, PR template, `SECURITY.md`, `CONTRIBUTING.md`, `.editorconfig`, `.gitignore` and `.env.example` |

Each template mixes two things:

- **Headings and tables**: the shape of the document. The skills keep these exactly, so add, remove or reorder sections here.
- **`{{placeholders}}`**: the values the agent fills in.

Templates carry no `<!-- guidance -->` comments, and `npm run validate` fails if one appears: whatever is in a template lands in the user's project. Put guidance for the agent in the skill (`skills/<name>/SKILL.md`) or a file in `shared/reference/` instead. House rules such as "every user story needs an acceptance criterion" or "always include a GDPR section" go there, or become a visible section in the template itself.

> [!WARNING]
> Keep the phase names and status words in `shared/templates/HANDBOOK.md` (Not started, Draft, Approved, Skipped). The orchestrator reads them to know where to resume.

## Change the stack defaults

`shared/reference/stack-defaults.md` is what the stack phase recommends when you don't have a preference. It's organised by project type, and every default comes with the reasons to pick it and when not to.

To make your team's stack the default, edit the entry for that project type. Keep both halves: the reasons are what the stack phase copies into ADR 0002, and the "when not to" part is how it knows to suggest something else.

## Change the security baseline

`shared/reference/security-baseline.md` is the checklist every threat model ends with. Each item has an id (like `SB-01`) that threats and mitigations point to, so add new items with new ids rather than renumbering old ones.

## Change how it talks

- `shared/reference/interview-guide.md` sets how every question is asked: one at a time, with a recommended default and two or three options. Change the tone or the question format here.
- `shared/reference/glossary.md` holds the plain-English definitions used at the Beginner explain level. Add the terms your course or team uses.

## Fork it for a uni course

A course fork is a good way to give every student the same professional starting point. A setup that works well:

1. Set the stack you teach as the default for each project type you allow.
2. Add your required sections to `shared/templates/PRD.md` and `shared/templates/DESIGN.md`, and say what you're looking for in the matching skill (`skills/groundwork-brief/SKILL.md` and `skills/groundwork-design/SKILL.md`).
3. Add your course's rules to `shared/templates/AGENTS.md` (for example, "explain every new function in a comment" or "no packages outside this list"), so students' agents follow them too.
4. Ask students to run `/groundwork` and hand in `docs/` with their first milestone.

## Change the skills themselves

The skills are in `skills/<name>/SKILL.md`, written as numbered steps for the agent. You can edit them like any other Markdown file. A few rules keep them working (the validator checks the first three):

- the frontmatter `name` must match the folder name;
- the `description` must say when to use the skill and stay under 1024 characters;
- any relative path a skill mentions must exist inside that skill's own folder;
- the output paths are a contract between skills. If you change one, change it everywhere. See [CONTRIBUTING.md](../CONTRIBUTING.md#the-output-contract).

If you make something other people would want, a pull request is very welcome.
