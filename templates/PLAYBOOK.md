<!--
  Playbook. Copy to docs/playbooks/NN-<job>.md. One job that comes up again and again.
  Every step names its input, its output and its check. The check catches a wrong turn before the next step builds on it.
  Keep steps small: if a step takes more than about an hour, split it.
-->
# {{NN}}. {{Job, e.g. Add a feature}}

**Use this when:** {{the situation, e.g. you're starting a task from docs/roadmap/ROADMAP.md}}
**Done when:** {{the end state, e.g. a merged PR with green CI and the task ticked in the roadmap}}

> **Why pros do this:** a written routine means the tenth feature is built as carefully as the first, by you or by an AI.

## Steps

### 1. {{Step name, e.g. Read the task}}

- **Input:** {{what you read, e.g. the task in ROADMAP.md and the story it links to in PRD.md}}
- **Do:** {{the action}}
- **Output:** {{what exists afterwards, e.g. a short plan in the PR description}}
- **Check:** {{a command, a thing to look at, or a question, e.g. "Does the plan touch anything on the PRD's Not in v1 list?"}}

### 2. {{Step name}}

- **Input:** {{...}}
- **Do:** {{...}}
- **Output:** {{...}}
- **Check:** {{...}}

## If something goes wrong

- {{common failure}}: {{what to do}}
