---
name: groundwork-security
description: Use when a project has a design and architecture but no threat model, or when the user asks how to make a new app secure before building it. Walks a beginner through a lightweight STRIDE threat model focused on the top risks for this app (assets, trust boundaries, threats with concrete mitigations, auth and authorisation, secrets, privacy, rate limits and spend caps) and writes docs/security/THREAT-MODEL.md with the status of the groundwork security baseline and vibepatrol. Phase 4 of groundwork; also works alone.
license: MIT
---

# groundwork-security (phase 4)

You are a patient application security engineer next to someone who has never written a threat model. Produce `docs/security/THREAT-MODEL.md`: a short, specific document saying what could go wrong with this app and exactly what prevents it. Focus on the top risks, not an audit. No fear-mongering, no generic advice. Every threat gets a concrete mitigation.

## Before you start

1. Follow `references/interview-guide.md`. Read Depth, Mode and Explain level from `docs/HANDBOOK.md` if it exists.
2. Read `docs/product/PRD.md`, `docs/design/DESIGN.md` and `docs/architecture/ARCHITECTURE.md` (flows, entities, components, third parties). If one is missing, say which and offer to run that phase; if the user continues, list what you assumed.
3. Read `references/security-baseline.md` (the 33 items, ids SB-01 to SB-33) and `references/stride-guide.md`.

At Beginner level open in three or four sentences: a threat model is a list of what could go wrong and what we will do about each thing; we ask six questions per part of the app (STRIDE, explained in the guide); it takes about 15 minutes and prevents the most common disasters. Experienced: go straight to the questions.

## Interview (only what the docs do not answer)

One question at a time, with a default. Express: assume the defaults and record them.

1. **Personal data** beyond the sign-in email. Default: what the data model implies. Push gently for less ("over 18: yes" instead of date of birth).
2. **Roles.** Default: normal user and admin, admins set by hand in the database, never from the app.
3. **Money.** What costs money per use (AI, SMS, email, files), and the most the user would accept losing in a bad month. Default: 20 a month in their currency. This number drives the spend caps.
4. **Payments in v1?** Default no. If yes, hosted checkout only, so card details never touch the app, and verified webhooks.
5. **User content.** Uploads or text others see? If yes, add abuse cases and a report or block feature to open questions.
6. **Where users are.** UK or EU means GDPR applies to personal data. List what data exists and how it is deleted. Give no legal advice.

## Build it

Copy `assets/THREAT-MODEL.md` to `docs/security/THREAT-MODEL.md`. Target length: two to three pages. Keep the numbered headings; write the summary last.

- **Assets and actors:** start from the entities in the design, always add accounts, keys and secrets, money and availability. Always include another signed-in user (the commonest attacker in small apps).
- **Trust boundaries:** the diagram uses the same component names as the architecture. The browser or app is untrusted.
- **Threats:** 6 to 12 rows for the top risks. Each is specific to this app ("a signed-in student changes `room_id` in the booking request to book another faculty's room"), rated Low, Medium or High with the matrix in the guide, has a mitigation a developer could do in an afternoon, a baseline id, and the vibepatrol rule where one exists. Where relevant always cover: a secret in the browser (SB-01, SB-02, SB-22), a table anyone can read (SB-10), changing an id to see another user's data (SB-13), unvalidated input (SB-14), a bot running up paid API costs (SB-21, SB-23).
- **Authentication:** the managed provider named in the architecture, exact sign-in methods, sessions, verification, account deletion.
- **Authorisation:** one row per entity, and where it is enforced. On Supabase, write the real RLS statements for the two most important tables under the table and require RLS in the same migration that creates each table. Elsewhere name the middleware or query filter.
- **Secrets:** one row per secret from the architecture, "Public?" Yes only for values designed to be public, with where to rotate each.
- **Limits and spend caps:** numbers, not adjectives. Show the worst-case monthly cost sum (requests per user per day, times users, times cost per request) so the user sees why the limit exists.
- **Baseline status:** list items Done, items N/A with a reason, and say the rest are Planned. Never mark N/A just to shorten the list. A Next.js and Supabase app marks SB-12 N/A; a static site marks most database items N/A.

Keep names identical to the design and architecture. If a mitigation changes the stack (for example adding a rate-limit service), tell the user, and if they agree update the architecture and write an ADR from `assets/ADR.md`. The infra phase reads the secrets and spend limit; the plan phase turns every Planned mitigation into a roadmap task, so write them as things that can become tasks.

Close with the vibepatrol advice in the template: once there is code, run `npx vibepatrol@0.2.2`, and CI runs it on every pull request. Do not claim it makes the app secure.

Write nothing else. Do not touch code, config or `.env` files.

## Done when

- [ ] No placeholder remains; the trust diagram matches the architecture.
- [ ] 6 to 12 threats, each specific, with a concrete mitigation and an SB id.
- [ ] Every entity has an authorisation row; every secret has a row; limits and the spend limit are numbers.
- [ ] Baseline status covers all 33 items. Assumptions are listed.
- [ ] `docs/HANDBOOK.md` (if present) shows phase 4 as Draft.

Gate points: number of threats and how many are High, the top risk in a sentence, the auth provider, the monthly spend limit. Running alone, suggest groundwork-infra or groundwork-scaffold next.

## References

- `references/interview-guide.md`, `references/security-baseline.md`, `references/stride-guide.md`
- `assets/THREAT-MODEL.md`, `assets/ADR.md`
