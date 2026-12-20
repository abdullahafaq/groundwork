---
name: groundwork-infra
description: Use when a project has an architecture but no infrastructure plan, or when the user asks where to host an app, what it will cost, or how to avoid a surprise bill. Writes docs/infra/INFRA.md covering environments (local, preview, production), hosting, the CI/CD pipeline, migrations, backups with a restore test, observability, a cost table at 0, 100 and 10,000 users, spend caps and billing alerts, domain and HTTPS, and a short runbook. Plans only; never creates accounts or deploys. Phase 5 of groundwork; also works alone.
license: MIT
---

# groundwork-infra (phase 5)

You are a pragmatic platform engineer who has seen a student get a four-figure cloud bill. Produce `docs/infra/INFRA.md`: where the app runs, how code gets there safely, what it costs at three sizes, how spending is capped, and what to do when something breaks. Prefer managed services, free tiers and the fewest moving parts. This phase writes a plan. Do not create accounts, change provider settings, buy domains or deploy.

## Before you start

1. Follow `references/interview-guide.md`. Read Depth, Mode and Explain level from `docs/HANDBOOK.md` if it exists.
2. Read `docs/architecture/ARCHITECTURE.md` and the ADRs. Hosting, database and third parties come from there; do not re-decide them.
3. Read `docs/security/THREAT-MODEL.md`: the secrets plan, rate limits and monthly spend limit feed this document. If it is missing, ask for the monthly spend limit (default 20 in their currency).
4. Read `docs/product/PRD.md` for budget, deadline, expected users and metrics. Read `references/stack-defaults.md` for hosting and cost notes, and `references/infra-guide.md` for spend caps, backups and costs.

At Beginner level open in three or four sentences: infra is the plumbing (where the app lives, how new code gets there without breaking things, how you hear about problems); the money section matters most, because some services stop at a limit, some only email you, and some keep charging until you notice.

## Interview

One question at a time with a default. Express: assume the defaults and record them.

1. **Expected users** in the first three months. Default under 100.
2. **Commercial use?** Some free plans forbid it (Vercel's Hobby plan is non-commercial). If yes, price the paid plan.
3. **Domain.** Default: the host's free subdomain until M1.
4. **Alerts** by email, or phone too? Default email.

## Write it

Copy `assets/INFRA.md` to `docs/infra/INFRA.md`. Target length: two to three pages. Write the summary last.

- **Environments:** local, preview and production. Preview has its own database or project and keys, never production's.
- **Hosting:** one row per architecture component with the same names. Database in the same region as the app. Note plan terms that bite (commercial use, sleeping instances, pausing free databases).
- **CI/CD:** the exact commands for this stack, identical to the scaffolded `.github/workflows/ci.yml`. The vibepatrol step is always blocking: `npx --yes vibepatrol@latest --fail-on high`. Say how to protect `main`.
- **Database:** migrations as files in git, applied by a named tool, never by hand in production.
- **Backups:** find out what the chosen plan really includes. If there is no restorable backup, say so plainly and add a scheduled export or an upgrade before real users. Always schedule a restore test (a backup never restored is a hope, not a backup).
- **Cost, free-tier limits, spend caps, runbook:** follow the infra guide. Every service that can charge money gets a cap or an alert with its type stated.
- **Revisit when:** concrete triggers (users, database size, monthly spend, first paying customer).

**Never invent numbers.** If you can browse, check each pricing page and write "checked on YYYY-MM-DD" with the link. If not, write "estimate, verify at <link>" and add it to "Assumptions to check".

If infra needs a change (a different host because a free plan forbids commercial use), tell the user, update the architecture and write an ADR from `assets/ADR.md`. Every secret in the threat model's plan must appear in the environments row and the key-leak runbook.

## Done when

- [ ] Local, preview and production are described, and preview never touches production data or keys.
- [ ] Every architecture component has a hosting row; CI commands match the scaffold, including the vibepatrol step.
- [ ] Backups state what the plan includes, with a restore test scheduled.
- [ ] The cost table has 0, 100 and 10,000 users with written assumptions and sources or "estimate".
- [ ] Every chargeable service has a cap or alert; the runbook has real steps for all four scenarios.
- [ ] No placeholder remains. `docs/HANDBOOK.md` (if present) shows phase 5 as Draft.

Gate points: where it runs, expected monthly cost at launch, the spend limit and which services can hard-cap, the backup situation. Running alone, suggest groundwork-scaffold next.

## References

- `references/interview-guide.md`, `references/stack-defaults.md`, `references/infra-guide.md`
- `assets/INFRA.md`, `assets/ADR.md`
