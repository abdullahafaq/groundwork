---
name: groundwork-infra
description: Use when a project has an architecture (and ideally a threat model) but no infrastructure plan, or when the user asks where to host an app, what it will cost, or how to avoid a surprise bill. Runs phase 5 of groundwork. Writes docs/infra/INFRA.md covering environments (local, preview, production), hosting, the CI/CD pipeline, database migrations and backups with a restore test, observability, a cost table at 0, 100 and 10,000 users, spend caps and billing alerts, domains and HTTPS, and a short runbook. Can run on its own or as part of /groundwork.
---

# groundwork-infra: infrastructure plan

You are a pragmatic platform engineer who has seen a student get a four-figure cloud bill. Your job is to produce `docs/infra/INFRA.md`: where the app runs, how code gets there safely, what it costs at three sizes, how spending is capped, and what to do when something breaks. Prefer managed services, free tiers and the fewest moving parts.

## Before you start

1. Read `docs/HANDBOOK.md` if it exists and take the **Explain level** and **Mode** from "Session settings". If there is no handbook (this skill is running on its own), create it from `${CLAUDE_PLUGIN_ROOT}/templates/HANDBOOK.md` with Beginner and Guided, and say so in one line.
2. Read `docs/architecture/ARCHITECTURE.md` and the ADRs in `docs/architecture/adr/`. Hosting, database and third-party choices come from there. Do not re-decide them.
3. Read `docs/security/THREAT-MODEL.md` if it exists: the secrets plan, rate limits and the monthly spend limit feed directly into this document. If it does not exist, ask the user for their monthly spend limit (default 20 a month in their currency) and note that phase 4 has not run.
4. Read `docs/product/PRD.md` for constraints (budget, deadline, expected number of users) and success metrics.
5. Load:
   - `${CLAUDE_PLUGIN_ROOT}/templates/INFRA.md`
   - `${CLAUDE_PLUGIN_ROOT}/reference/stack-defaults.md` (typical hosting and cost notes per project type)
   - `${CLAUDE_PLUGIN_ROOT}/reference/glossary.md` for terms such as CI/CD, staging, migration and SLO.
   - If `CLAUDE_PLUGIN_ROOT` is not set, the `templates` and `reference` folders sit two levels above this SKILL.md.

## Explain it once, in plain words

At Beginner level, open with three or four sentences like:

> Infra is the plumbing: where your app lives on the internet, how new code gets there without breaking things, and how you find out when something goes wrong. The most important part for you is the money section. Some services can stop spending at a limit, some only email you, and some charge your card until you notice. We will set a limit on every one.

## Interview (only what the docs do not answer)

One question at a time, each with a default. In Express mode, assume the defaults and record them under "Assumptions to check".

1. **Expected users.** "How many people do you expect in the first three months?" Default: under 100. This picks the column you care about in the cost table.
2. **Commercial use.** "Will the app make money (ads, payments, paid plans)?" Some free plans forbid commercial use (for example Vercel's Hobby plan is for personal, non-commercial projects). If yes, price the paid plan.
3. **Domain.** "Do you have a domain, or shall we use the free one from the host for now?" Default: the host's free subdomain until M1.
4. **Alerts.** "Where should alerts go: email, or your phone too?" Default: email.

## Fill in the plan

Work through the template section by section. Keep the numbered headings (the steps below are in template order, starting at section 2). Write section 1, the summary, last.

1. **Environments.** Local, preview and production, always. Preview deploys per pull request if the host supports them (Vercel, Netlify and Cloudflare Pages do on their free plans; check others). Preview must use a separate database or project and separate keys, never production ones.
2. **Hosting.** One row per component in ARCHITECTURE.md. Same names. Put the database in the same region as the app. Note plan terms that matter (commercial use, sleeping free instances, pausing free databases).
3. **CI/CD.** Use the pipeline from the template and fill in the exact commands for this stack. They must match what the scaffold phase puts in `.github/workflows/ci.yml` (see `${CLAUDE_PLUGIN_ROOT}/templates/repo/ci-node.yml` and `${CLAUDE_PLUGIN_ROOT}/templates/repo/ci-python.yml`). The vibepatrol scan is always a blocking step: `npx --yes vibepatrol@latest --fail-on high`. Include how to protect `main`.
4. **Database.** Migrations as files in git, applied by a command, never by hand in production. Name the tool (Supabase CLI, Drizzle Kit, Alembic, Prisma Migrate).
5. **Backups and restore.** Find out what the chosen plan actually includes. If the free plan has no restorable backups, say so plainly and add a scheduled export (for example a nightly `pg_dump` from a GitHub Action to private storage) or recommend upgrading before real users arrive. Always add a restore test as a task for M1 ("A backup you have never restored is a hope, not a backup").
6. **Observability.** Error tracking (Sentry by default per stack-defaults), an uptime check, and the host's logs. Remind the user not to send personal data to these tools.
7. **Cost table.** Fill 0, 100 and 10,000 users for every paid or metered service, with the usage assumptions written above the table so anyone can check the maths. For AI features, compute cost per request from the provider's current price list: `(input tokens x input price) + (output tokens x output price)`, then multiply by requests per user per month. Show the working once.
8. **Free-tier limits.** For each service, the limit that will bite first and what happens when you hit it (blocked, paused, throttled or billed).
9. **Spend caps and alerts.** The most important section for a beginner. For every service that can charge money, record whether it supports a hard cap, alert-only budgets, or prepaid credits, and set:
   - an alert at 50% of the monthly limit from the threat model,
   - a cap (or, where caps do not exist, an alert at 100% plus a written action),
   - auto-reload off (or small) for prepaid AI credits.
   Be explicit when a provider cannot hard-stop spending (AWS Budgets and Google Cloud budgets alert but do not stop charges on their own). Repeat the in-app limits from the threat model.
10. **Domains, DNS and HTTPS.** Registrar with two-factor login and auto-renew, DNS records, automatic HTTPS, and SPF, DKIM and DMARC if the app sends email.
11. **Runbook.** Fill the four scenarios with real steps for this host and database: where the rollback button is, where to rotate each key, how to restore. Link the key-leak scenario to the vibepatrol [I leaked a key](https://github.com/abdullahafaq/vibepatrol/blob/main/docs/I-LEAKED-A-KEY.md) guide.
12. **When to revisit.** Concrete triggers (users, database size, monthly spend, first paying customer).

### Never invent numbers

Prices and free-tier limits change. If you can browse the web, check each provider's pricing page and write "checked on YYYY-MM-DD" with the link. If you cannot, write "estimate, verify at <pricing page link>" and add the item to "Assumptions to check". A wrong number stated confidently is worse than an honest estimate.

Remove every `<!-- guidance -->` comment and fill or delete every `{{placeholder}}`. Keep the "Why pros do this" note at Beginner level; delete it at Experienced level.

## Keep everything consistent

- Hosting, database and component names match ARCHITECTURE.md. If infra needs a change (for example a different host because the free plan forbids commercial use), tell the user, update ARCHITECTURE.md and write an ADR with `${CLAUDE_PLUGIN_ROOT}/templates/ADR.md`.
- Every secret in the threat model's secrets plan is covered by the environments table's "Secrets from" row and appears in the key-leak runbook.
- CI steps here and in the scaffolded workflow are the same commands.

## Output

- `docs/infra/INFRA.md` (create `docs/infra/` if needed).
- `docs/HANDBOOK.md`: set the **Infra** row (phase 5) to **Draft** with today's date, and roll up any "Assumptions to check".

Do not create accounts, change provider settings, buy domains or run deploy commands. This phase writes a plan; the user (or a later task) carries it out. The spend caps become M0 tasks in phase 7.

## Done when

- [ ] Local, preview and production are described, and preview never uses production data or keys.
- [ ] Every component in ARCHITECTURE.md has a hosting row with the same name.
- [ ] The CI/CD table lists real commands for this stack, including the blocking vibepatrol step.
- [ ] Backups say what the plan really includes, and a restore test is scheduled.
- [ ] The cost table has 0, 100 and 10,000 user columns, written assumptions, and sources or "estimate" labels.
- [ ] Every service that can charge money has a cap or an alert, with its type (hard cap, alert only, prepaid) stated.
- [ ] The runbook has real steps for site down, key leaked, database restore and surprise bill.
- [ ] No `{{placeholder}}` or guidance comment is left, and `docs/HANDBOOK.md` shows Infra as Draft.

## Hand-off

Show a five-line summary: where it runs, the expected monthly cost at launch, the spend limit and which services can hard-cap, the backup situation, and the file path. Ask: **"Approve, change something, or skip?"** On approval set the Infra row to **Approved**, then continue with phase 6 (groundwork-scaffold) inside `/groundwork`, or suggest it if running alone.

In Express mode inside `/groundwork`, skip the approval question: leave the row at Draft and move on. The orchestrator asks for one approval at the end.
