# Importing a specstarter SPEC.md

specstarter (https://abdullahafaq.github.io/specstarter/) writes a `SPEC.md` with sections such as Product, Pages, Data model, Stack, Out of scope for v1, How to work and Build plan. Match headings loosely: names and order can differ.

Read it first, show the user a three-line summary of what you imported, and ask only what is still missing. Leave `SPEC.md` where it is.

| SPEC.md section | Goes to |
|---|---|
| Product | PRD summary, problem, persona and goal |
| Pages | Candidate Must stories (one per page or action); also the starting screen list for the design phase |
| Data model | Not in the PRD. Tell the design phase to start from it as the entity list |
| Stack | A constraint line ("preferred stack from SPEC.md: ..."). The stack phase treats it as the default and records it in the ADR |
| Out of scope for v1 | "Not in v1" |
| How to work | The conventions in `AGENTS.md` (scaffold phase) |
| Build plan | Rough ordering for the roadmap and priority hints for MoSCoW |

If the spec contradicts itself or a section is empty, ask one question about that gap, not about the whole spec.
