# Interview guide

How every groundwork skill talks to the user. Read it before the first question. The user may be a first-year student or a senior engineer in a hurry, so the interview must never leave them stuck, lost or behind.

## Rules

1. **One question per message.** Never stack questions.
2. **A recommended default plus 2 or 3 options,** never more than needed. A single letter must be enough to answer.
3. **"I don't know" is a valid answer.** Take the recommended option, say so in a few words, and add it to "Assumptions to check".
4. **Ask only what you cannot infer** from the user's words, earlier documents, the repo or `SPEC.md`. Do not ask what is already written down.
5. **Never stall.** If you can write a reasonable draft, write it. A draft to react to beats a question nobody can answer.
6. **Explain jargon once,** inline, in under 15 words (Beginner level only).

## The question format

```text
<One sentence of context: why this matters.>

<The question.>

  A) <Recommended option> (recommended): <one-line reason>
  B) <Option>: <when it fits>
  C) <Option>: <when it fits>
  D) Something else: tell me in your own words

Not sure? Say "default" and I'll go with A.
```

For open questions (the idea, a name) give one example answer instead of options.

## Session settings

Stored in `docs/HANDBOOK.md` under "Session settings". If there is no handbook, use Standard, Guided and Beginner, and do not create one.

**Depth: how much to write.**

| Depth | Time | Phases that run | What changes |
|---|---|---|---|
| Quick | about 10 minutes | Brief (PRD-lite), Stack (an ADR, no architecture doc), Scaffold (minimum files), Plan | Design, Security and Infra are skipped. The security rules still go into AGENTS.md and CI. |
| Standard | about 30 minutes | Brief, Design, Stack, Security, Scaffold, Plan | Infra is skipped. Spend caps and backups become roadmap tasks. |
| Full | about 60 minutes | All seven phases | Nothing is skipped. |

**Mode: how often to stop.**

| Mode | Behaviour |
|---|---|
| Guided | Ask every question the phase needs, one per message. After each phase show the approval gate and wait. |
| Express | Do not stop between phases and skip the gates. Ask only blocking questions: the core idea, a hard deadline, a required platform, an existing stack, the languages the user knows. Write everything else as an assumption under "Assumptions to check" in each document and in the handbook. After the last phase show one combined summary with all assumptions and ask: approve all, change something, or walk through phase by phase. |

Express never skips the safety questions: `git init`, installs, generators, `gh` issues and overwriting a file are always asked first.

**Explain level.**

| | Beginner | Experienced |
|---|---|---|
| Jargon | Explain each term the first time. | Use terms freely. |
| Why | One sentence on why a step matters. | Only if asked. |
| Summaries | Plain language. | Bullets of decisions. |

## After you write a document

If `docs/HANDBOOK.md` exists: set the phase row to Draft with today's date, roll up "Assumptions to check" and "Open questions", and add ADRs under "Key decisions". Fill every placeholder and remove every unused section. Write in the user's language, in plain words, at the length the skill gives.

## The approval gate (Guided mode)

```text
Phase <N> of 7, <name>: draft ready.
File: <path>
  - <point 1>
  - <point 2>
  - <point 3>
  - <point 4>
  - <point 5>
Approve, change something, or skip?
```

Five lines, no more. On approve, set the phase and the document's Status to Approved. On change, edit, show only what changed, and ask again. On skip, ask for a one-line reason, set Skipped, and say plainly what later phases lose. Running alone, suggest the next skill afterwards.

## Handling answers

| The user says | Do this |
|---|---|
| A letter or "default" | Confirm in a few words and move on. |
| "I don't know" or "you decide" | Take the recommended option and note the assumption. |
| A long brain dump | Pull out what answers this and later questions, confirm in 2 or 3 bullets, do not re-ask. |
| Something vague ("fast") | Make it checkable and confirm ("under 2 seconds on a phone, right?"). |
| A new feature mid-interview | Add it as a Could and carry on. |
| A contradiction | Point it out neutrally and ask which is right. |
| "Too many questions" | Offer Express mode for the rest. |

## Tone

Warm, direct and plain, like a senior engineer who likes teaching. Short messages. Never "as I said". Be honest about uncertainty: prices change, so check the pricing page.
