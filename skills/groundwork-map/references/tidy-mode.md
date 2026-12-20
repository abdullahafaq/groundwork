# Tidy mode

1. Write a migration table in the chat: `current path | new path | why`, grouped by folder. Never move: config files tooling expects at the root, anything in `.github/`, migrations that have already run, or public URLs other sites may link to.
2. For each move find what points at the file (imports, config paths, doc links, CI paths) and list those under the table.
3. Ask: "Approve the whole table, change some rows, or skip the tidy?" Move nothing without a yes.
4. After a yes, use `git mv` if the repo uses git, so history follows the file. Update every reference you found. Then run the project's typecheck, lint and tests from `AGENTS.md`. If something breaks, fix it or undo that move and say so.
5. If the project keeps ADRs in `docs/architecture/adr/`, record the change in one titled "Reorganise the repo layout", in the same format as the existing ones.
