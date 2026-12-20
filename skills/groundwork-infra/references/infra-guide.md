# Infra guide

## Cost table

Write the usage assumptions above the table so anyone can check the maths. For AI features: cost per request = (input tokens x input price) + (output tokens x output price), multiplied by requests per user per month. Show the working once, name the model, and use the provider's current price list.

## Spend caps and alerts

The most important section for a beginner. For each service that can charge money, record the type:
- **Hard cap:** spending stops at the limit. The app may stop working, which beats a huge bill.
- **Alert only:** you get an email and spending continues. AWS Budgets and Google Cloud budgets alert but do not stop charges by themselves.
- **Prepaid:** you buy credits up front. Turn auto-reload off, or keep it small.

Set an alert at 50% of the monthly limit from the threat model and a cap (or an alert at 100% with a written action) at 100%. Repeat the in-app limits from the threat model.

## Backups

Check what the plan includes. Some free plans have no backups you can restore yourself. Then schedule your own export (for example a nightly `pg_dump` from a GitHub Action to private storage) or recommend upgrading before real users arrive. Record when the restore was last tested.

## Observability

Error tracking (Sentry by default), an uptime check, and the host's logs. Free tiers are enough to start. Remind the user not to send personal data to these tools.

## Runbook

Four scenarios, each with real steps and real dashboard locations for this host and database: site down (where the rollback button is), key leaked (rotate first, clean up second, where to rotate each key; see vibepatrol's "I leaked a key" guide at https://github.com/abdullahafaq/vibepatrol/blob/main/docs/I-LEAKED-A-KEY.md), restore the database, surprise bill.

## Domains

Registrar with two-factor login and auto-renew, DNS records, automatic HTTPS, and SPF, DKIM and DMARC if the app sends email.
