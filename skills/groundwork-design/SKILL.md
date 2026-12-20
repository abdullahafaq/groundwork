---
name: groundwork-design
description: Use after a PRD exists and before choosing a stack or writing code, when the user needs to work out how the product will work. Reads docs/product/PRD.md, proposes user flows (steps plus Mermaid), screens with empty, loading and error states, a data model with ownership and personal data, the actions with who may call each, edge cases, accessibility and copy tone, then writes docs/design/DESIGN.md. Stack-neutral. Phase 2 of groundwork; also works alone.
license: MIT
---

# groundwork-design (phase 2)

Turn the brief into something buildable: flows, screens, data and actions. Stay stack-neutral: no framework, database or host names. The stack phase reads this document, then comes back to add concrete types. Mostly you propose and the user reacts. A beginner cannot design a data model from a blank page, but can easily say "no, a booking can have several people".

## Before you start

1. Follow `references/interview-guide.md`. Read Depth, Mode and Explain level from `docs/HANDBOOK.md` if it exists.
2. Read `docs/product/PRD.md`. If it is missing, stop and offer: A) run groundwork-brief first (recommended), B) describe the product in a few sentences and write a minimal PRD first. Never design without a written brief.
3. If `SPEC.md` has a Data model or Pages section, start from it.
4. If `docs/design/DESIGN.md` exists, summarise it in two lines and ask whether to improve it (recommended) or start fresh.

## Work out the design

Do the analysis yourself first, then check only the uncertain parts. Method and checklists are in `references/design-checks.md`.

1. **Shape:** screens, commands, endpoints or a mix. For non-UI projects the Screens section lists commands or endpoint groups.
2. **Flows:** one per Must story or tight group, written from the user's point of view, including first use and what happens when a step fails. Each has a Mermaid flowchart.
3. **Screens:** every screen the flows touch, with purpose, story IDs, and empty, loading and error states. IDs SC-01 and up.
4. **Data model:** nouns from the stories become entities. Plain types, required or not, personal data marked, owner of each record, a Mermaid `erDiagram`.
5. **Actions:** verbs from the stories. Read or write, input, output, signed in or not, and who may call it. This "who" column is the security phase's main input, so be specific. IDs AC-01 and up.
6. **Edge cases** from the checklist, each with a decided behaviour.
7. **Accessibility and copy:** the baseline in the template, and a voice that fits the persona.

## The interview

Ask only what you cannot infer; usually 3 to 6 questions, each with a default. The ones that matter:

- **Accounts:** do people sign in? Default yes if anyone stores personal data or sees others' data.
- **The flow that matters most:** show the flow list, ask which should feel best. It gets extra detail.
- **The data model** (the most valuable question): show entities with one line each and the relationships in plain English ("a booking belongs to one room and one person"), and ask if it matches real life. Explain "entity" at Beginner level.
- **Ownership** where "who can see this?" is not obvious: only the owner, the same group, everyone signed in, public.
- **Tone:** three voices that fit the persona.

Express: ask only the data model question if it is truly ambiguous. If the design shows the PRD missed a story, add it with a new ID and tell the user. Never renumber.

## Write it

Copy `assets/DESIGN.md` to `docs/design/DESIGN.md`. Target length: two to three pages. Use identical entity and field names everywhere, because later phases copy them. Every flow, screen and action lists its story IDs. Valid Mermaid only (see the checks file). Guesses go under "Assumptions to check". Set Status to Draft.

## Check before showing it

- [ ] Every Must story appears in a flow; nothing serves a "Not in v1" item.
- [ ] Every entity has an owner rule and PII is marked; every write action says who may call it.
- [ ] Every screen has empty, loading and error states, or a reason they do not apply.
- [ ] No technology names appear.

Gate points: flows and the key one, number of screens, the entities and main relationship, the most sensitive data, the trickiest edge case. Running alone, suggest groundwork-stack next.

## Done when

- [ ] `docs/design/DESIGN.md` exists with no placeholders and the checks above pass.
- [ ] Mermaid blocks are valid and match the text. New stories are in the PRD with new IDs.
- [ ] `docs/HANDBOOK.md` (if present) shows phase 2 as Draft or Approved.

## References

- `references/interview-guide.md`, `references/design-checks.md`
- `assets/DESIGN.md`
