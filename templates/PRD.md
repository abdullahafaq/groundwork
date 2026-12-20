# {{project_name}}: product requirements (PRD)

<!--
groundwork guidance (delete these comments once the document is filled in):
- A PRD answers "what are we building, for whom, and why", not "how". No frameworks, databases or hosting in here.
- Write in plain sentences. If a stranger cannot understand a line, rewrite it.
- Every user story gets a stable ID (US-01, US-02 ...). Later documents (design, threat model, roadmap) refer to these IDs,
  so never renumber. If a story is dropped, mark it "Dropped" instead of deleting it.
- Keep it short. A good v1 PRD for a small project fits on 2 to 4 printed pages.
-->

| Field         | Value                     |
|---------------|---------------------------|
| Status        | {{status}}                |
| Owner         | {{owner}}                 |
| Last updated  | {{date}}                  |
| Related       | `docs/HANDBOOK.md`        |

> **Why pros do this:** writing the problem and scope down before any code is the cheapest bug fix there is. A sentence that
> changes in this document costs a minute. The same change after three weeks of building costs three weeks.

## 1. Summary

<!-- 3 to 5 sentences. What it is, who it is for, the one problem it solves, and what "done" looks like for v1.
     Someone who reads only this section should be able to explain the project to a friend. -->

{{summary}}

## 2. Problem

<!-- Describe the pain, not the solution. Who feels it, how often, and what it costs them (time, money, stress, missed chances).
     Use a concrete example: "Every Monday, Sara spends 20 minutes ..." beats "Users struggle with ...". -->

{{problem_statement}}

**How people cope today:** {{current_alternatives}}

<!-- List what people do now (a spreadsheet, a WhatsApp group, a competitor, nothing). If the answer is "nothing and they don't
     mind", the problem may not be real. That is worth knowing now. -->

## 3. Target users

<!-- At most two personas. One is better. A persona is a believable person, not a demographic. Give them a goal and a frustration. -->

### Persona 1: {{persona_1_name}}

- **Who:** {{persona_1_description}}
- **Goal:** {{persona_1_goal}}
- **Frustration today:** {{persona_1_frustration}}
- **Tech comfort:** {{persona_1_tech_comfort}}

### Persona 2: {{persona_2_name}} (optional)

- **Who:** {{persona_2_description}}
- **Goal:** {{persona_2_goal}}
- **Frustration today:** {{persona_2_frustration}}

> **Why pros do this:** "for everyone" means "for no one". A named persona lets you settle arguments quickly: "would Sara
> actually use this?" is easier to answer than "would users want this?".

## 4. Jobs to be done

<!-- The job the user "hires" the product to do. Format: When <situation>, I want to <motivation>, so I can <outcome>.
     Two to four jobs is plenty. -->

1. When {{situation}}, I want to {{motivation}}, so I can {{outcome}}.

## 5. Goals and success metrics

<!-- How will you know v1 worked? Pick 1 to 3 measurable signals with a target and a time frame.
     Good: "10 real students book a room through it in the first two weeks."  Bad: "Users love it." -->

| Goal              | Metric                   | Target          | Measured how            |
|-------------------|--------------------------|-----------------|-------------------------|
| {{goal}}          | {{metric}}               | {{target}}      | {{measurement_method}}  |

## 6. User stories

<!-- Format: As a <persona>, I want <capability>, so that <benefit>.
     Priority uses MoSCoW: Must (v1 is pointless without it), Should (important, not vital), Could (nice to have),
     Won't (explicitly not in v1). Acceptance criteria are short, testable statements: "Given ..., when ..., then ...".
     Aim for 4 to 8 Musts. More than about 10 Musts usually means the MVP is too big. -->

| ID    | Story                                                        | Priority | Acceptance criteria                          |
|-------|--------------------------------------------------------------|----------|----------------------------------------------|
| US-01 | As a {{persona}}, I want {{capability}}, so that {{benefit}}. | Must     | {{acceptance_criteria}}                      |
| US-02 | As a {{persona}}, I want {{capability}}, so that {{benefit}}. | Should   | {{acceptance_criteria}}                      |

> **Why pros do this:** MoSCoW forces the hard conversation early. Everything feels like a Must until you have to cut. Cutting on
> paper is painless; cutting half-built code is not.

## 7. Scope

### In v1 (the MVP)

<!-- The Must stories, phrased as a short list a non-technical friend would understand.
     The MVP should be buildable in roughly 2 to 4 weeks of evenings by the people you actually have. -->

- {{mvp_item}}

### Not in v1 (non-goals)

<!-- Be explicit. Every item here is a feature someone (maybe you, maybe an AI agent) will be tempted to build early.
     Writing it down gives everyone permission to say "not yet". Include the Won't stories here. -->

- {{non_goal}}

### Later (ideas parked for after v1)

- {{later_idea}}

## 8. Constraints

| Constraint        | Detail                                       |
|-------------------|----------------------------------------------|
| Time              | {{time_available}}                           |
| Deadline          | {{deadline}}                                 |
| Budget            | {{budget}}                                   |
| Skills            | {{skills_and_languages_known}}               |
| Team              | {{team}}                                     |
| Platform          | {{platform_requirements}}                    |
| Legal or policy   | {{legal_constraints}}                        |

<!-- Legal or policy: anything like "uses university data", "users under 18", "handles payments", "EU users (GDPR)".
     Write "None known" rather than leaving it blank. -->

## 9. Risks

<!-- What could make this fail? Think product risk (nobody wants it), execution risk (too big, skills gap) and
     external risk (an API you rely on changes or gets expensive). Each risk needs a mitigation, even a small one. -->

| Risk          | Likelihood (L/M/H) | Impact (L/M/H) | Mitigation          |
|---------------|--------------------|----------------|---------------------|
| {{risk}}      | {{likelihood}}     | {{impact}}     | {{mitigation}}      |

## 10. Assumptions to check

<!-- Things written in this document that the user did not explicitly confirm (always used in Express mode).
     Format: - [ ] Assumption, and why it was made. Delete the section only when the list is empty. -->

- [ ] {{assumption}}

## 11. Open questions

| Question       | Owner      | Decide by       |
|----------------|------------|-----------------|
| {{question}}   | {{owner}}  | {{decide_by}}   |

## Change log

| Date      | Change                     |
|-----------|----------------------------|
| {{date}}  | First draft.               |
