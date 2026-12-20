# Roadmap: {{project_name}}

Status: {{status}} · Updated: {{date}} · Based on: PRD, design, architecture, threat model, infra

## Where we are
Milestone {{M0}}, next task {{M0.1}}.

## How to work a task
Each task below is one small loop you can review in about five minutes.
1. Start a fresh session. Say: "Read AGENTS.md, then do task M0.1 from docs/roadmap/ROADMAP.md."
2. Plan: the agent lists the files it will change. Read it before it edits.
3. Smallest change that meets Done when.
4. Run lint, typecheck, tests and the app yourself.
5. Review the diff, then commit.
Broken at step 4 or 5? Fix it or revert, then retry. Tick the task here.

## Milestones
| Milestone | Goal | Target |
|---|---|---|
| M0 Walking skeleton | {{a_deployed_empty_app_with_ci_green}} | {{week_1}} |
| M1 MVP | {{all_must_stories_usable}} | {{weeks}} |
| M2 {{name}} | {{should_stories}} | {{when}} |
| M3 {{name}} | {{could_stories_and_polish}} | {{when}} |

Targets are estimates, not promises.

## M0: Walking skeleton
Exit criteria:
- [ ] The app is live at {{production_url}} over HTTPS.
- [ ] CI runs install, lint, typecheck, test, build and the vibepatrol scan, and is green on `main`.
- [ ] Secrets are in the host's settings. `.env.example` is current.
- [ ] Every baseline item tagged M0 is Done or N/A. Spend caps are set.

### M0.1 {{Verb and object}}
- **Goal:** {{one_sentence_outcome}}
- **Context:** {{files_and_docs_to_read}}
- **Constraints:** {{what_not_to_touch_or_add}}
- **Done when:**
  - [ ] {{observable_result}}
  - [ ] `{{check_command}}` passes
- **Serves:** {{US-xx_SC-xx_THR-xx_SB-xx}} · **Depends on:** {{none}} · **Size:** {{S or M}}

## M1: MVP
Exit criteria:
- [ ] Every Must story in the PRD works end to end in production.
- [ ] Every baseline item is Done or N/A, and a backup has been restored once.
- [ ] Empty, loading and error states exist for every MVP screen.
- [ ] {{success_metric_is_being_measured}}

### M1.1 {{Verb and object}}
- **Goal:** {{one_sentence_outcome}}
- **Context:** {{files_and_docs_to_read}}
- **Constraints:** {{what_not_to_touch_or_add}}
- **Done when:**
  - [ ] {{observable_result}}
  - [ ] `{{check_command}}` passes
- **Serves:** {{refs}} · **Depends on:** {{M0.x}} · **Size:** {{S or M}}

## M2: {{name}}
- {{story_or_theme}}

## M3: {{name}}
- {{story_or_theme}}

## Not doing
- {{non_goal_from_the_prd}}

## Assumptions to check
- [ ] {{assumption}}
