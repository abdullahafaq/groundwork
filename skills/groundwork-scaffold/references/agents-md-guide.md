# Filling AGENTS.md

`AGENTS.md` loads into every agent session, so every line must earn its place. The template is under 60 lines. Keep the finished file under about 60 lines. Detail belongs in the docs it links to, or in per-folder cards (the groundwork-map skill).

- **Commands:** list only commands that exist and that you ran. Delete a row rather than invent a command (for example no Typecheck row for a plain JavaScript project).
- **Stack:** one line, from the architecture table. Name the real tools.
- **Repo map:** top-level folders only, about four lines, one short note each. The folder cards take it deeper later.
- **Conventions:** one line of naming and style rules from the stack (and from `SPEC.md` "How to work", if present). The rest of the section is fixed.
- **Security rules:** fill the three placeholders for the stack, then add at most two project-specific lines from the threat model (for example "Never use the service role key outside one file").
- **`{{client_secret_rule}}` examples:**
  - Next.js: "Only variables prefixed `NEXT_PUBLIC_` reach the browser, so never put a secret in one."
  - Vite: the same with `VITE_`. Expo: the same with `EXPO_PUBLIC_`.
  - Other: "Secrets are read only in server code."
- **`{{data_access_rule}}` examples:**
  - Supabase: "Row-level security is on for every table, with a policy per operation, in the same migration that creates it. Never use the service role key outside trusted server code."
  - Other databases: "Every query that reads or writes user data filters by the signed-in user's id or role."
- **`{{validation_library}}`:** Zod for TypeScript, Pydantic for Python.
- Write direct instructions ("Do X", "Never Y"). Never put a secret in the file.
- Rules that must never break (like "do not delete the database") need hooks or permissions in the agent, not only a sentence here.
- Claude Code reads `CLAUDE.md`; most other agents read `AGENTS.md` directly. So `CLAUDE.md` imports it with `@AGENTS.md`.
