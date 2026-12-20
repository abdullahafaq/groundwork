# {{number}}. {{title}}

<!--
groundwork guidance (delete these comments once the ADR is filled in):
- An Architecture Decision Record (ADR) captures one significant decision: the situation, what was decided and what it costs.
  This template follows Michael Nygard's original format, with "Options considered" added because beginners learn the most
  from seeing what was rejected and why.
- File name: docs/architecture/adr/NNNN-short-title-in-kebab-case.md, numbered in order (0001, 0002 ...). Never reuse a number.
- Title: a short phrase in the imperative, naming the decision. "Use Supabase for database and auth", not "Database".
- ADRs are append-only. To change a decision, write a new ADR and set the old one's status to
  "Superseded by NNNN". Do not rewrite history; the old reasoning is valuable.
- Length: usually one screen. If it is longer, it is probably two decisions.
-->

| Field     | Value                                   |
|-----------|-----------------------------------------|
| Date      | {{date}}                                |
| Status    | {{status}}                              |
| Deciders  | {{deciders}}                            |

<!-- Status is one of: Proposed, Accepted, Rejected, Deprecated, Superseded by NNNN. -->

> **Why pros do this:** six months from now, someone will ask "why on earth did we pick this?". Usually that someone is you.
> An ADR answers in two minutes, so the decision is either defended or consciously changed, rather than quietly undone.

## Context

<!-- The situation that forces a decision: the requirements, constraints and forces at play. Facts, not opinions.
     Point to the PRD or design where relevant, e.g. "US-03 needs real-time seat counts" or "the team only knows Python". -->

{{context}}

## Options considered

<!-- Two to four realistic options. One line on each: the main upside and the main downside for this project. -->

| Option          | Upside                     | Downside                      |
|-----------------|----------------------------|-------------------------------|
| {{option}}      | {{upside}}                 | {{downside}}                  |

## Decision

<!-- One or two sentences in active voice: "We will use X for Y." Then the main reason. -->

We will {{decision}}.

{{main_reason}}

## Consequences

<!-- What becomes easier and what becomes harder because of this. Be honest about the costs; every decision has them. -->

**Good:**

- {{positive_consequence}}

**Bad or risky:**

- {{negative_consequence}}

**Follow-ups:**

- {{follow_up}} <!-- e.g. "Revisit if monthly cost passes the budget in the PRD", or "Write ADR for file storage when needed" -->
