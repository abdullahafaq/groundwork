<!--
  Folder card. Copy to <folder>/AGENTS.md and fill with real facts from the code.
  Keep it to 15 to 40 lines. Leave out any section you can't fill honestly.
  Worked mini example, for src/db/ in a Supabase app:
    Purpose: schema, migrations and access rules for Postgres.
    Rules: every new table gets RLS turned on in the same migration; never edit a migration that has run.
-->
# {{folder}}

Part of [{{parent card or root AGENTS.md}}]({{relative link to parent AGENTS.md}}). {{One sentence: what this folder is for.}}

## What lives here

<!-- 3 to 6 bullets. Name real files or patterns. -->
- `{{file or pattern}}`: {{what it is}}

## Read first

<!-- The 1 to 3 files that explain this folder best, in reading order. -->
1. [`{{file}}`]({{link}}): {{why}}

## Rules here

<!-- Only rules that are true for THIS folder. Project-wide rules stay in the root AGENTS.md. Be specific. -->
- {{rule}}

## Don't

- {{the mistake people or agents most often make here}}

## Talks to

<!-- Which other folders this one uses or is used by. Link their cards. -->
- [`{{other folder}}`]({{link to its AGENTS.md}}): {{how}}

## Check your work

```bash
{{the command that tests this part, e.g. npm test -- src/db}}
```
