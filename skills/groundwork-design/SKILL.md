---
name: groundwork-design
description: Use after a PRD exists and before choosing a stack or writing code, when the user needs to work out how the product will actually work. Reads docs/product/PRD.md, proposes core user flows (numbered steps plus Mermaid flowcharts), a screen list with empty, loading and error states, a data model (entities, fields, ownership, Mermaid erDiagram), the actions or API surface with who may call each, edge cases, accessibility basics and copy tone, then writes docs/design/DESIGN.md. Stack-neutral. Phase 2 of groundwork; also works on its own.
---

# groundwork-design (phase 2: the design)

Turn the approved brief into a design someone could build from: flows, screens, data and actions. Stay **stack-neutral**: no
framework, database or hosting names. Those belong to the stack phase, which reads this document to make its choices and then
comes back to add concrete types, a schema sketch and how each action runs.

Most of this phase is you proposing and the user reacting. Beginners cannot design a data model from a blank page, but they can
easily say "no, a booking can have several people".

**Finding plugin files.** Templates and reference files live under `${CLAUDE_PLUGIN_ROOT}`. If that variable is not set, the
templates and reference folders sit two levels above this SKILL.md.

## Before you start

1. Read `${CLAUDE_PLUGIN_ROOT}/reference/interview-guide.md` and follow it for every question.
2. Read `docs/HANDBOOK.md` for the explain level and mode. If it is missing, create it from
   `${CLAUDE_PLUGIN_ROOT}/templates/HANDBOOK.md` and ask the explain level question.
3. Read `docs/product/PRD.md`. **If there is no PRD**, stop and say so in one line, then offer: A) run the groundwork-brief
   skill first (recommended), or B) describe the product in a few sentences and you will write a minimal PRD first. Never design
   without a written brief.
4. If `docs/design/DESIGN.md` exists, summarise it in two lines and ask whether to improve it (recommended) or start fresh.

## Work out the design

Do this analysis yourself first, then check the uncertain parts with the user.

1. **Product shape.** Decide what kind of interface this is: screens (web or mobile), commands (CLI), endpoints (API), or a mix.
   For non-UI projects, the "Screens" section lists commands or endpoint groups instead; keep every other section.
2. **Flows.** One flow per Must story or tight group of Must stories. Write numbered steps from the user's point of view,
   including the first-time path (sign up, empty state) and what happens when a step fails. Draw each flow as a Mermaid
   flowchart.
3. **Screens.** Walk every flow and list each screen it touches. For each: purpose, the story IDs it serves, and its empty,
   loading and error states. Give each an ID (SC-01 ...).
4. **Data model.** Take the nouns from the stories as candidate entities. For each: fields with plain types (text, number,
   boolean, date-time, id, enum, reference to X), whether required, which fields are personal data (PII), and who owns each
   record. Draw relationships as a Mermaid `erDiagram`. Include `id` and `created_at` on every entity.
5. **Actions.** Take the verbs from the stories as candidate actions. For each: read or write, input, output, whether sign-in is
   required, and who may call it (for example "the owner only", "anyone on the same course", "admins"). Give each an ID (AC-01 ...).
   This "who may call it" column is the security phase's main input, so be specific.
6. **Edge cases.** Check at least these and decide a behaviour for each that applies: two people acting on the same thing at
   once, double submission, empty and very long input, deleting something other records depend on, time zones, slow or no
   network, a third-party service being down, and a user who is removed or banned.
7. **Accessibility and copy.** Start from the accessibility checklist in the template. Propose a voice for the product's copy
   that fits the persona.

## The interview

Ask only what you cannot infer. In Guided mode this is usually 3 to 6 questions, one per message, each with a recommended
default. Typical ones:

- **Accounts.** "Do people need to sign in?" Default: yes, if anyone stores personal data or sees other people's data;
  no, for a single-user local tool.
- **Primary device.** "Where will people mostly use it?" Infer from the persona if possible; ask only if unclear.
- **The flow that matters most.** Show the flow list and ask which one should feel the best. That flow gets the extra detail.
- **The data model.** Show the entity list with one line each and the relationships in plain English
  ("a booking belongs to one room and one person"). Ask: "Does this match how it works in real life?" This is the most
  valuable question in the phase. Explain "entity" and "relationship" inline at Beginner level.
- **Ownership.** For any entity where "who can see this?" is not obvious, ask with options (only the owner, people in the same
  group, everyone signed in, public).
- **Tone.** Offer 3 voices that fit the persona, recommended first.

In Express mode, ask only the data model question if it is genuinely ambiguous. Everything else becomes an assumption.

If the design reveals something the PRD missed (a story needed for a flow to make sense, such as "reset password"), add it to
the PRD as a new story ID with a change log line, and tell the user. Never renumber existing stories.

## Writing the design

Copy `${CLAUDE_PLUGIN_ROOT}/templates/DESIGN.md` to `docs/design/DESIGN.md` and fill every section:

- Replace every `{{placeholder}}` and remove guidance comments once filled. Keep the "Why pros do this" callouts at Beginner level (they teach); remove them at Experienced level.
- Mermaid must be valid: plain node labels without quotes inside quotes, no parentheses inside square-bracket labels
  unless the label is wrapped in double quotes, and `erDiagram` attributes written as `type name`.
- Every flow lists the story IDs it covers. Every screen and action lists its story IDs.
- Use the same entity and field names everywhere in the document. The stack, security and scaffold phases copy them.
- Guesses go under "Assumptions to check". Unknowns go under "Open questions".
- Set Status to Draft and fill the date.

Then update `docs/HANDBOOK.md`: phase 2 to Draft with today's date, roll up assumptions and open questions.

## Consistency check before showing it

- [ ] Every Must story in the PRD appears in at least one flow.
- [ ] Every screen and action traces to at least one story; nothing serves a "Not in v1" item.
- [ ] Every entity has an owner rule, and every field holding personal data is marked as PII.
- [ ] Every write action says who may call it.
- [ ] Every screen has empty, loading and error states written down (or "Not applicable" with a reason).
- [ ] No technology names appear in the document yet (the stack phase adds them later).

## Approval

In Guided mode, show the approval gate from the interview guide. Good summary lines: number of flows and the key one, number of
screens, the entities and their main relationship, the most sensitive data, and the trickiest edge case. On approval set the
status to Approved in both the design and the handbook. When running alone, suggest the next step: the groundwork-stack skill,
or `/groundwork` to continue the full flow.

## Done when

- [ ] `docs/design/DESIGN.md` exists with flows, screens, data model, actions, edge cases, accessibility and copy filled in.
- [ ] Every Mermaid block is valid and matches the text around it.
- [ ] The consistency check above passes.
- [ ] Any new stories were added to the PRD with new IDs.
- [ ] `docs/HANDBOOK.md` shows phase 2 as Draft or Approved.

## Output

- `docs/design/DESIGN.md`
- `docs/product/PRD.md` (only if new stories were needed)
- `docs/HANDBOOK.md` (updated; created if missing)
