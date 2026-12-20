# Review checklist: what each document needs

- **PRD:** a problem written without the solution; a persona; stories with ids and MoSCoW priority; acceptance criteria on every Must; a measurable success metric; "Not in v1" with at least three items; no more than about 10 Musts; constraints and risks.
- **Design:** flows that cover every Must; screens with empty, loading and error states; a data model with ownership and personal data marked; actions with "who may call it"; edge cases.
- **Architecture:** a reason for every stack choice; a stack ADR; a diagram that agrees with the text; the key flow; limits. AI calls need a cost estimate and spend control.
- **Threat model:** specific threats (not generic), each with a mitigation and a baseline id; an authorisation row per entity; a secrets row per secret; rate limits as numbers. Compare against `security-baseline.md`: any baseline item that is neither Done nor N/A needs a roadmap task.
- **Infra:** a backup and restore plan with a restore test; a cost estimate at several sizes; spend caps or billing alerts; a runbook that covers a leaked key; environments where preview never uses production keys.
- **Roadmap:** a walking-skeleton milestone; tasks numbered, small (reviewable in about five minutes), in the prompt shape (Goal, Context, Constraints, Done when) with a checkable Done when.
- **AGENTS.md:** under about 60 lines; only commands that exist; a stack line, security rules, scope and a definition of done; no secrets. `CLAUDE.md` imports it.

Not findings: documents a lighter depth skipped on purpose (Quick skips design, security and infra; Standard skips infra), as long as their work moved somewhere (security rules into `AGENTS.md` and CI, spend caps and backups into roadmap tasks).
