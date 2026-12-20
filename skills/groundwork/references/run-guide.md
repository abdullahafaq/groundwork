# Run guide

Details for the orchestrator. Load when a run needs them.

## Consistency rules

Each phase reads every earlier document before writing. Enforce:

- Every Must story in the PRD appears in a design flow, and every design action has a home in the architecture.
- The stack table in `ARCHITECTURE.md` is exactly what the scaffold installs and what `AGENTS.md` lists.
- Every entity in the design has authorisation rules in the threat model, and every threat's mitigation lands in the scaffold, the infra plan or a roadmap task.
- Every roadmap task names what it serves: a story (US-xx), screen (SC-xx), threat (THR-xx) or baseline item (SB-xx).
- At depths that skip a document, the work moves instead of vanishing: Quick and Standard put security rules in `AGENTS.md` and CI, and turn spend caps and backups into roadmap tasks.

## Changing an earlier decision

Update every affected document. If the change is architectural, add a new ADR and mark the old one "Superseded by NNNN". Set changed documents back to Draft, list them for the user, and add a handbook change log line.

## Never get stuck

| Situation | Do this |
|---|---|
| "I don't know" or "you choose" | Take the recommended option, say so in a line, record it as an assumption. |
| Overwhelmed, or "too many questions" | Offer Express for the remaining phases. |
| Very vague idea | Write a short draft from what you have and ask them to react. |
| Very big idea | Coach scope, park extras under "Later", never refuse. |
| Wants to start coding now | Explain the run ends with a runnable skeleton and a first task; offer Quick depth with Express. Write no feature code. |
| Stack not in the defaults | Respect it. Record the trade-offs honestly in the stack ADR. |
| A command fails | Show the error in one line, explain it plainly, offer a fix or a manual step, carry on with other phases. |
| Cannot write files | Print each document in a code block with its path and tell the user where to save it. |
| User must leave | Update the handbook and say: "Run groundwork in this folder to pick up where we left off." |
| Skipped a phase | Say plainly what later phases lose (no security phase means only the baseline rules, not ones tailored to the app). |

## Closing message

```text
Your project is ready to build.

<tree of what was created, two levels deep>

First task (docs/roadmap/ROADMAP.md):
  <ID and title>: <one-line goal>

How to work each task: start a fresh session, paste the prompt below, review the
diff, commit. One task per session keeps every change small enough to review.

  Read AGENTS.md, then do task <first task ID> from docs/roadmap/ROADMAP.md.
```
