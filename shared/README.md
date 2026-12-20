# shared

The single source of truth for files that more than one skill needs.

- `templates/`: the documents and repo files the skills fill in (PRD, design, architecture, ADR, threat model, infra, roadmap, handbook, AGENTS.md, folder cards, playbooks, and `repo/` for the scaffold).
- `reference/`: guides the skills read (interview guide, stack defaults, security baseline, glossary).

Every skill folder under `skills/` must be self-contained, so these files are copied into each skill that uses them: templates into `skills/<name>/assets/`, guides into `skills/<name>/references/`. The mapping lives at the top of `scripts/sync-skills.mjs`.

**Edit the files here, never the copies.** Then run:

```bash
node scripts/sync-skills.mjs          # copy the changes into the skills
node scripts/sync-skills.mjs --check  # exit 1 if any copy is out of date (CI runs this through validate)
```

Rules for templates: no guidance comments (guidance belongs in the skill, not in the user's document), and stay within the length targets that `scripts/validate.mjs` enforces.
