# 1. Record architecture decisions

| Field     | Value              |
|-----------|--------------------|
| Date      | 2026-12-20         |
| Status    | Accepted           |
| Deciders  | Project owner      |

> **Why pros do this:** six months from now, someone will ask "why on earth did we pick this?". Usually that someone is you.
> An ADR answers in two minutes, so the decision is either defended or consciously changed, rather than quietly undone.

## Context

StudyBuddy is built by one developer with help from AI coding assistants, across many short sessions. Neither the developer's
memory nor a chat history is a reliable place to keep the reasons behind decisions. Without a record, a later session can
"simplify" something that was done deliberately (for example, moving the overlap rule out of the database and into app code)
and nobody notices until double bookings appear.

## Options considered

| Option | Upside | Downside |
|---|---|---|
| Keep decisions in our heads and chat history | No effort | Lost the moment the chat is closed; AI sessions cannot see it |
| One long "decisions" section in the architecture doc | One place to look | Grows into a wall of text; hard to see when a decision changed |
| Architecture Decision Records (one short file per decision) | Small, dated, linkable from code and pull requests; history is kept | A few minutes per decision |

## Decision

We record every significant decision as an Architecture Decision Record in `docs/architecture/adr/`, using Michael Nygard's
format (context, decision, consequences). Files are numbered in order (`0001`, `0002` ...) and never renumbered.

A decision is "significant" if it changes the stack, the data model, how authentication or authorisation works, where data is
stored, or what the project costs.

ADRs are append-only. To change a decision, write a new ADR and set the old one's status to "Superseded by ADR NNNN".

## Consequences

- Anyone (or any AI agent) can learn why the project looks the way it does by reading a handful of one-page files.
- `AGENTS.md` tells agents to stop and propose an ADR instead of quietly changing an approved decision.
- Writing an ADR takes a few minutes. That cost is the point: it makes big changes deliberate.
- The [handbook](../../HANDBOOK.md) and [architecture](../ARCHITECTURE.md#13-decisions) list every ADR, so both need a new row whenever one is added.
