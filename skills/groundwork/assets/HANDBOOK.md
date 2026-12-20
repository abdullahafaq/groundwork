# {{project_name}} handbook

{{one_paragraph_summary}}

## Start here
1. `product/PRD.md`: what we are building, and what we are not.
2. `architecture/ARCHITECTURE.md` (if it exists; Quick depth skips it) and `architecture/adr/`: how the pieces fit, and why.
3. `../AGENTS.md`: the working rules for people and AI agents.
4. `roadmap/ROADMAP.md`: what to work on next.

## Phase status
| # | Phase | Document | Status | Updated | Notes |
|---|---|---|---|---|---|
| 1 | Brief | `product/PRD.md` | Not started | | |
| 2 | Design | `design/DESIGN.md` | Not started | | |
| 3 | Stack | `architecture/ARCHITECTURE.md`, `architecture/adr/` | Not started | | |
| 4 | Security | `security/THREAT-MODEL.md` | Not started | | |
| 5 | Infra | `infra/INFRA.md` | Not started | | |
| 6 | Scaffold | Repo files, `../AGENTS.md`, `../CLAUDE.md` | Not started | | |
| 7 | Plan | `roadmap/ROADMAP.md` | Not started | | |

Status words: Not started, Draft (written, waiting for review), Approved, Skipped (reason in Notes).

## Session settings
| Setting | Value |
|---|---|
| Depth | {{depth}} |
| Mode | {{mode}} |
| Explain level | {{explain_level}} |
| Started | {{start_date}} |
| Last session | {{last_session_date}} |

## Key decisions
| ADR | Decision | Status | Date |
|---|---|---|---|
| 0001 | Record architecture decisions | Accepted | {{date}} |

## Assumptions to check
- [ ] {{assumption}} ({{source_document}})

## Open questions
| Question | Owner | Decide by | Source |
|---|---|---|---|
| {{question}} | {{owner}} | {{when}} | {{document}} |

## How to resume
Open this folder in your coding agent and run groundwork again. It reads this file and continues at the first phase that is not Approved or Skipped.

To start building, paste:

```text
Read AGENTS.md, then do task {{first_task_id}} from docs/roadmap/ROADMAP.md.
```

## Change log
| Date | Change |
|---|---|
| {{date}} | Handbook created. |
