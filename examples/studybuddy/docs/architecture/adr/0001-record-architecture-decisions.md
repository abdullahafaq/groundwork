# 0001. Record architecture decisions

Date: 2026-12-20 · Status: Accepted · Deciders: project owner

## Context
This project needs a light way to record significant technical decisions and the reasons for them, so that future contributors and AI agents understand why things are the way they are.

## Decision
We will record each significant decision as an ADR in `docs/architecture/adr/`, numbered in order, in the format context, decision, consequences. ADRs are never rewritten. A changed decision gets a new ADR that supersedes the old one, and the old one is marked "Superseded by NNNN".

## Consequences
- Good: a short, searchable history of why. New people and agents catch up quickly.
- Bad or risky: a little writing for each decision.
