# Infrastructure plan: {{project_name}}

> **Status:** {{status}} · **Last updated:** {{date}} · **Phase:** 5 of 7 (Infra)
> **Reads from:** [Architecture](../architecture/ARCHITECTURE.md) · [Threat model](../security/THREAT-MODEL.md)

<!--
HOW TO FILL THIS IN (delete this comment block in the final document)

This document answers: where does the app run, how does code get there safely, what does it cost,
how do we stop it costing more than we can afford, and what do we do when something breaks.

Rules:
- Use the hosting and database choices already made in ARCHITECTURE.md. If this phase changes one, add an ADR.
- Prices and free-tier limits change often. Check each provider's pricing page, write the date you checked,
  and link it. If you cannot check, write "estimate, verify at <link>" instead of inventing a number.
- Prefer managed services and free tiers until real users arrive. Boring is good.
-->

## 1. Summary

<!-- Three lines: where it runs, how it deploys, and the expected monthly cost at launch. -->

{{summary}}

> **Why pros do this:** deciding where things run and what they cost before you build means no 2am surprises: no "it works on my machine", no bill you did not expect, no lost data with no backup.

## 2. Environments

<!-- Three environments is the professional minimum. Preview deploys give every pull request its own URL, so you test changes before they reach users. Preview must never use production secrets or the production database. -->

| | Local | Preview | Production |
|---|---|---|---|
| **Purpose** | Building and testing on your machine | Checking each pull request before merge | Real users |
| **URL** | `http://localhost:{{port}}` | {{per-PR URL from the host}} | {{https://your-domain}} |
| **Database** | {{local or dev project}} | {{dev or preview project}} | {{production project}} |
| **Secrets from** | `.env.local` (git-ignored) | {{host}} preview env vars | {{host}} production env vars |
| **Deployed by** | You (`{{dev_command}}`) | Automatically on every pull request | Automatically on merge to `main` |

## 3. Hosting

| Component | Service | Plan | Region | Why |
|---|---|---|---|---|
| {{web app}} | {{host}} | {{plan}} | {{region close to users}} | {{reason}} |
| {{database}} | {{service}} | {{plan}} | {{same region as the app}} | {{reason}} |

<!-- Check the plan's terms, not just the price. Example: Vercel's Hobby plan is for personal, non-commercial use, so a project that takes payments needs Pro. Free database projects on some providers pause after a period of inactivity. -->

## 4. CI/CD pipeline

<!-- CI (continuous integration) checks every change automatically. CD (continuous deployment) ships it automatically once checks pass. Keep the steps identical to .github/workflows/ci.yml. -->

```mermaid
flowchart LR
  A[Push a branch] --> B[Open a pull request]
  B --> C{CI: install, lint,<br/>typecheck, test, build,<br/>vibepatrol scan}
  C -- fails --> A
  C -- passes --> D[Preview deploy]
  D --> E[Review the preview]
  E --> F[Merge to main]
  F --> G[Production deploy]
  G --> H[Smoke check]
```

| Step | Command or tool | Blocks merge? |
|---|---|---|
| Install | `{{install_command}}` | Yes |
| Lint | `{{lint_command}}` | Yes |
| Typecheck | `{{typecheck_command}}` | Yes |
| Test | `{{test_command}}` | Yes |
| Build | `{{build_command}}` | Yes |
| Safety scan | `npx --yes vibepatrol@latest --fail-on high` | Yes |
| Preview deploy | {{host}} | No, but review it |
| Production deploy | {{host}}, on merge to `main` | n/a |

**Branch protection on `main`:** require a pull request and passing CI before merging. On GitHub: Settings, Branches (or Rules), add a rule for `main`.

## 5. Database

- **Migrations:** {{tool, for example Supabase CLI migrations in supabase/migrations}}. Every schema change is a migration file in git, reviewed in a pull request. Nobody edits the production schema by hand.
- **Workflow:** write migration, apply locally, test, open pull request, merge, apply to production with `{{command}}`.
- **Seed data:** {{how to get realistic local data without copying production data}}

## 6. Backups and restore

<!-- Say exactly what is backed up, how often, where, for how long, and when the restore was last tested. Check what the chosen plan includes: some free plans have no backups you can restore yourself, in which case schedule your own export (for example a nightly pg_dump from a GitHub Action to private storage). -->

| What | How | How often | Kept for | Last restore test |
|---|---|---|---|---|
| {{database}} | {{provider backups / scheduled export}} | {{daily}} | {{7 days}} | {{date, or "before launch"}} |
| {{file storage}} | {{...}} | {{...}} | {{...}} | {{...}} |

## 7. Observability

<!-- How you find out something is wrong before your users tell you. Free tiers are enough to start. Do not send personal data to these tools. -->

| Need | Tool | Free tier enough? | Alerts go to |
|---|---|---|---|
| Errors (crashes, exceptions) | {{Sentry or similar}} | {{yes, until N events/month}} | {{email}} |
| Uptime (is the site up?) | {{uptime checker}} | {{yes}} | {{email / phone}} |
| Logs | {{host's built-in logs}} | {{retention}} | n/a |
| Product analytics (optional) | {{privacy-friendly tool or none}} | {{...}} | n/a |

## 8. Cost estimate

<!-- Estimate monthly cost at three sizes. Write down the usage assumptions so the numbers can be checked. For AI apps, cost per request = (input tokens x input price) + (output tokens x output price); multiply by requests per user per month. Use the provider's current price list and say which model. -->

**Usage assumptions:** {{e.g. each active user makes 30 requests a day, 5 AI generations a week of about 1,500 input and 500 output tokens}}

| Service | 0 users (just us) | 100 users | 10,000 users | Notes |
|---|---|---|---|---|
| {{host}} | {{$0}} | {{$...}} | {{$...}} | {{plan change needed at ...}} |
| {{database}} | {{$0}} | {{$...}} | {{$...}} | {{...}} |
| {{AI provider}} | {{$...}} | {{$...}} | {{$...}} | {{model, cost per request}} |
| Domain | {{$/year divided by 12}} | same | same | |
| **Total per month** | **{{$...}}** | **{{$...}}** | **{{$...}}** | |

### Free-tier limits that matter

| Service | Limit | What happens when you hit it | Checked on |
|---|---|---|---|
| {{service}} | {{limit}} | {{blocked / paused / billed / throttled}} | {{date}} ([pricing]({{url}})) |

## 9. Spend caps and billing alerts

<!-- The single most important section for a beginner. Some providers can hard-stop spending, some can only alert you, some are prepaid. Know which is which.
  - Hard cap: spending stops at the limit (your app may stop working, which is better than a huge bill).
  - Alert only: you get an email, spending continues. Examples: AWS Budgets and Google Cloud budgets alert but do not stop charges by themselves.
  - Prepaid: you buy credits up front. Turn auto-reload OFF, or set it to a small amount.
Set an alert at 50% and a cap (or alert) at 100% of what you are willing to lose in a month. -->

| Service | Type | Monthly limit | Alert at | Where to set it | Done? |
|---|---|---|---|---|---|
| {{AI provider}} | {{hard cap / alert only / prepaid}} | {{$20}} | {{$10}} | {{console path}} | [ ] |
| {{host}} | {{...}} | {{...}} | {{...}} | {{...}} | [ ] |
| {{database}} | {{...}} | {{...}} | {{...}} | {{...}} | [ ] |

**In-app limits** (from the threat model): {{per-user daily limits, max_tokens per call}}

## 10. Domains, DNS and HTTPS

- **Domain:** {{domain}} at {{registrar}}, auto-renew on, two-factor login on.
- **DNS:** {{where DNS is managed and which records point where}}
- **HTTPS:** {{host}} issues and renews certificates automatically. Redirect all HTTP to HTTPS.
- **Email (if the app sends any):** {{provider}}, with SPF, DKIM and DMARC records set so emails do not land in spam.

## 11. Runbook

<!-- Short, numbered steps someone can follow while stressed. Real commands and real dashboard locations for THIS stack. -->

### Site is down

1. Check the uptime alert and the host's status page: {{status page URL}}.
2. Check the latest deploy in {{host}}. If it started after the last good deploy, roll back: {{exact rollback steps}}.
3. Check the error tracker for a new spike, and the database dashboard for connection or quota errors.
4. Write down what happened and what fixed it in the review log below.

### A key leaked

1. **Rotate first.** Create a new key at the provider, update it in {{host}} env vars for every environment, redeploy, then revoke the old key.
2. Check the provider's usage page for activity you did not cause.
3. Remove the key from the code. If it was committed, follow [I leaked a key](https://github.com/abdullahafaq/vibepatrol/blob/main/docs/I-LEAKED-A-KEY.md) to clean history. Rotating matters more than cleaning: assume anything that reached GitHub has been copied.
4. Add a check so it cannot happen again (`npx vibepatrol` runs in CI already).

### Restore the database

1. {{exact steps for this provider: where backups are, how to restore to a new project or point in time}}
2. Point a preview deploy at the restored database and check the data before switching production.
3. Record the date in section 6.

### Surprise bill

1. Open the provider's usage page and find which key, project or endpoint spent the money.
2. Lower or disable the cap, revoke the key if usage is not yours, and add the missing in-app limit.
3. Contact the provider's support: many will waive a first, clearly abusive bill if you act fast.

## 12. When to revisit this plan

<!-- The limits of this setup, so future you knows when to upgrade. -->

- {{e.g. more than N daily users, database over N MB, AI spend over $N a month, first paying customer}}

## Assumptions to check

- {{assumption}}

## Review log

| Date | Change | By |
|---|---|---|
| {{date}} | First version | {{author}} |
