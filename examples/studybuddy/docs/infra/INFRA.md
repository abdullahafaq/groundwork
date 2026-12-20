# Infrastructure plan: StudyBuddy

> **Status:** Approved · **Last updated:** 2026-12-20 · **Phase:** 5 of 7 (Infra)
> **Reads from:** [Architecture](../architecture/ARCHITECTURE.md) · [Threat model](../security/THREAT-MODEL.md)

## 1. Summary

StudyBuddy runs on two managed services: Vercel for the Next.js app and Supabase for Postgres and Auth, both in London. There are
three environments: your laptop, a preview per pull request (using a staging database), and production. GitHub Actions runs the
checks on every pull request, and on merge to `main` it applies database migrations first and deploys the app second, so the code
never runs ahead of the schema. Everything is free until the pilot, when production moves to Supabase Pro (about $25 a month) for
daily backups. The runbook at the end covers the five things most likely to go wrong.

> **Why pros do this:** deciding where things run and what they cost before you build means no 2am surprises: no "it works on
> my machine", no bill you did not expect, no lost data with no backup.

## 2. Environments

| | Local | Preview | Production |
|---|---|---|---|
| **Purpose** | Building and testing on your machine | Checking each pull request before merge | Real students |
| **URL** | `http://localhost:3000` | `https://studybuddy-<hash>-<team>.vercel.app` (one per push) | `https://studybuddy.example` |
| **Database** | Local Supabase in Docker (`supabase start`), rebuilt from migrations and `seed.sql` | Supabase project `studybuddy-staging` | Supabase project `studybuddy-prod` |
| **Emails** | Caught by the local Supabase mail viewer (link shown by `supabase status`); nothing is really sent | Sent through Resend | Sent through Resend |
| **Secrets from** | `.env.local` (git-ignored) | Vercel "Preview" env vars (staging values) | Vercel "Production" env vars |
| **Deployed by** | You (`npm run dev`) | Vercel, automatically on every push to a pull request | GitHub Actions `deploy.yml`, on merge to `main`, after migrations |

Preview deploys share one staging database. That is fine for one developer. Staging holds only seed data and test accounts,
never a copy of production data.

## 3. Hosting

| Component | Service | Plan | Region | Why |
|---|---|---|---|---|
| Web app (pages, server actions, route handlers) | Vercel | Hobby until the pilot; Pro if the university gets involved (commercial use) | Functions in `lhr1` (London), set in `vercel.json` | Next.js runs best here; preview per pull request; next to the database |
| Database and auth (staging) | Supabase | Free | `eu-west-2` (London) | Free plan allows two projects; staging can pause when idle |
| Database and auth (production) | Supabase | Free until M3, then Pro | `eu-west-2` (London) | Pro gives daily backups and no pausing; UK students' data stays in the UK |
| Email | Resend | Free | n/a | Supabase's built-in email is for testing only and sends to team addresses only |
| Error tracking | Sentry | Developer (free) | EU data region | Errors from day one; EU region keeps data in Europe |
| Uptime | UptimeRobot | Free | n/a | Pings `/api/health` every 5 minutes, emails on failure |

`vercel.json` in the repository:

```json
{
  "regions": ["lhr1"],
  "git": { "deploymentEnabled": { "main": false } }
}
```

`deploymentEnabled.main: false` stops Vercel deploying `main` by itself. Production deploys come from GitHub Actions instead,
straight after the migrations succeed (section 4). Pull request previews still deploy automatically.

## 4. CI/CD pipeline

CI (continuous integration) runs the checks on every change. CD (continuous deployment) ships `main` to production without
anyone copying files by hand.

```mermaid
flowchart LR
    PR["Pull request"] --> APP["ci.yml / app: install, lint, typecheck, test, build, vibepatrol"]
    PR --> DB["ci.yml / db: supabase start, supabase test db"]
    PR --> PV["Vercel preview deploy (staging database)"]
    APP --> M{"Review, then merge to main"}
    DB --> M
    PV --> M
    M --> MS["deploy.yml: migrate staging"]
    MS --> MP["deploy.yml: migrate production"]
    MP --> DP["deploy.yml: build and deploy production"]
```

| Step | Command or tool | Blocks merge? |
|---|---|---|
| Install | `npm ci` | Yes |
| Lint | `npm run lint` | Yes |
| Typecheck | `npm run typecheck` | Yes |
| Test | `npm test` | Yes |
| Build | `npm run build` (with placeholder public env values) | Yes |
| Safety scan | `npx --yes vibepatrol@latest --fail-on high` | Yes |
| Database tests | `supabase start` then `supabase test db` (pgTAP tests in `supabase/tests/`) | Yes |
| Preview deploy | Vercel Git integration | No, but click through it before merging |
| Migrate staging | `supabase link --project-ref "$STAGING_PROJECT_REF"` then `supabase db push` | n/a (runs after merge) |
| Migrate production | Same, with the production ref and password, in the `production` GitHub environment | n/a |
| Production deploy | `vercel pull --yes --environment=production`, `vercel build --prod`, `vercel deploy --prebuilt --prod` | n/a |

`main` is protected: changes land only through a pull request with all "Blocks merge" checks green. Dependabot opens pull
requests weekly for npm packages and GitHub Actions; they go through the same checks.

## 5. Database

- **Migrations:** Supabase CLI migrations in `supabase/migrations/`. Every schema change is a migration file in git, reviewed in a
  pull request. Nobody edits the staging or production schema in the dashboard.
- **Workflow:**
  1. `supabase migration new <short_name>` creates an empty, timestamped file.
  2. Write the SQL. A new table gets RLS, policies, grants and a pgTAP test in the same pull request.
  3. `supabase db reset` rebuilds your local database from all migrations plus `seed.sql`.
  4. `supabase test db` runs the database tests. `npm test` runs the app tests.
  5. Open a pull request. CI repeats steps 3 and 4 on a clean machine.
  6. Merge. `deploy.yml` applies the migration to staging, then production, then deploys the code.
- **Backwards compatible only:** for about a minute per deploy, the old code runs against the new schema. So migrations only
  add (new tables, new nullable columns, new functions). Removing or renaming something takes two pull requests: first stop
  using it in code and deploy, then remove it in a migration.
- **Never edit a migration that has been merged.** Fix it with a new migration.
- **Seed data:** `supabase/seed.sql` creates the six pods and four pilot courses, and nothing personal. Test students are created
  inside pgTAP tests and rolled back. Production data is never copied to staging or laptops.

## 6. Backups and restore

| What | How | How often | Kept for | Last restore test |
|---|---|---|---|---|
| Production database (before the pilot) | Nothing to back up: no real users yet, and seed data is in git | n/a | n/a | n/a |
| Production database (from M3) | Supabase Pro daily backups | Daily | 7 days | Drill before launch (task in M3), then once a term |
| Production database, extra copy | `supabase db dump` (schema and data) during the drill, encrypted, deleted afterwards | Each drill | Until the drill is done | With the drill |
| Code, migrations, seed data, docs | Git on GitHub | Every push | Forever | n/a |

Supabase Pro also offers point-in-time recovery as a paid add-on. It is not needed for a pilot where losing up to a day of
bookings is an inconvenience, not a disaster.

## 7. Observability

| Need | Tool | Free tier enough? | Alerts go to |
|---|---|---|---|
| Errors (crashes, exceptions) | Sentry, set up with the Next.js wizard, default personal data off | Yes: about 5,000 errors a month | Owner's email |
| Uptime (is the site up?) | UptimeRobot checking `GET /api/health` every 5 minutes | Yes | Owner's email and phone app |
| Logs | Vercel runtime logs; Supabase logs explorer (API, Postgres, Auth) | Yes, with short retention on free plans | n/a |
| Product metrics | Weekly SQL queries in the Supabase SQL editor for the PRD metrics (weekly active bookers, share of open sessions) | Yes | n/a |

No analytics script in v1. The PRD metrics come from the database, so students are not tracked around the site.

## 8. Cost estimate

Approximate list prices in US dollars, noted on 2026-12-20. Prices and free tiers change: check each pricing page before relying
on these numbers. "Users" means students active in a month.

| Service | 0 users (building) | 100 users (pilot) | 10,000 users (whole university) | Notes |
|---|---|---|---|---|
| Vercel | $0 (Hobby) | $0 (Hobby) | $20 (Pro, one member) | Hobby is for non-commercial use. A university-backed service needs Pro. |
| Supabase | $0 (two free projects) | $25 (production on Pro; staging stays free) | $25 to $60 (Pro, plus a larger compute size and disk if needed) | Pro includes credit for the smallest compute size. |
| Resend | $0 | $0 (stagger launch invites, see below) | $20 (Pro) | About 4 sign-in emails per active student per month. |
| Sentry | $0 | $0 | $0 to $26 | Upgrade only if the free error quota runs out. |
| UptimeRobot | $0 | $0 | $0 | |
| Domain | about $1 (about £10 a year) | same | same | |
| **Total per month** | **about $1** | **about $26** | **about $66 to $127** | Pilot fits the PRD budget of £30 a month. |

### Free-tier limits that matter

| Service | Limit | What happens when you hit it | Checked on |
|---|---|---|---|
| Supabase Free | Project pauses after about a week with no activity | Site cannot load data until you restore the project in the dashboard. Staging only; production is on Pro from M3. | 2026-12-20 ([pricing](https://supabase.com/pricing)) |
| Supabase Free | 500 MB database per project; no downloadable backups | Writes are limited; no backups to restore. Reason production moves to Pro. | 2026-12-20 ([pricing](https://supabase.com/pricing)) |
| Resend Free | 100 emails a day, 3,000 a month | Sign-in emails stop until the next day. **Launch day risk:** inviting 100+ students at once can exceed 100 sign-ins. Invite one course per day in launch week. | 2026-12-20 ([pricing](https://resend.com/pricing)) |
| Vercel Hobby | Non-commercial use only; usage limits far above the pilot's needs | Must move to Pro if the university or a society runs it | 2026-12-20 ([pricing](https://vercel.com/pricing)) |
| Sentry Developer | About 5,000 errors a month | New errors are dropped until next month | 2026-12-20 ([pricing](https://sentry.io/pricing/)) |

## 9. Spend caps and billing alerts

Until M3, no account has a payment card attached except the domain registrar, so nothing else can send a bill. That is the
simplest spend cap there is.

| Service | Type | Monthly limit | Alert at | Where to set it | Done? |
|---|---|---|---|---|---|
| Supabase (from M3) | Hard cap: Spend Cap on (Pro default), so usage beyond the plan is restricted, not billed | $25 | Supabase usage emails at 80% of quotas | Organisation settings, Billing | [ ] |
| Vercel (only if moved to Pro) | Spend Management with a hard limit that pauses production | $30 | 50%, 75%, 100% notifications | Team settings, Billing, Spend Management | [ ] |
| Resend | Prepaid plan limit (free tier, then a fixed plan) | $0, later $20 | Usage notification emails | Resend dashboard, Usage | [ ] |
| Sentry | Free plan, no card | $0 | n/a | n/a | [ ] |
| Domain registrar | Auto-renew on, with renewal reminder | about £10 a year | 30 days before renewal | Registrar account settings | [ ] |

## 10. Domains, DNS and HTTPS

- **Domain:** `studybuddy.example` (placeholder) at any mainstream registrar, auto-renew on, two-factor login on.
- **DNS:** managed at the registrar. The apex and `www` point to Vercel using the records Vercel shows when you add the domain.
  `www` redirects to the apex.
- **HTTPS:** Vercel issues and renews certificates automatically and redirects HTTP to HTTPS. HSTS is set in `next.config`
  security headers (threat model SB-20).
- **Email:** Resend sends from `signin@mail.studybuddy.example`. The `mail` subdomain gets the SPF and DKIM records Resend shows,
  plus a DMARC record (`v=DMARC1; p=none; rua=mailto:<owner's address>` to start, tightened to `p=quarantine` once reports look
  clean). Then test with real `@student.example.ac.uk` inboxes, because university filters are strict.
- **Supabase Auth URL settings:**
  - Production project: Site URL `https://studybuddy.example`; Redirect URLs `https://studybuddy.example/auth/confirm`.
  - Staging project: Site URL `http://localhost:3000`; Redirect URLs `http://localhost:3000/**` and
    `https://studybuddy-*-<team>.vercel.app/**` (previews).
  - Both: the magic link email template links to `{{ .RedirectTo }}?token_hash={{ .TokenHash }}&type=email`, and SMTP points at Resend.

## 11. Runbook

### Site is down

1. Check the uptime alert, [Vercel status](https://www.vercel-status.com) and [Supabase status](https://status.supabase.com).
2. Check the latest deploy in Vercel. If it started after the last good deploy, roll back: Vercel dashboard, Deployments, pick
   the last good production deployment, **Instant Rollback** (or `vercel rollback` with the CLI).
3. If the app is up but shows "Could not load pods", check the Supabase dashboard: is the project paused, out of quota, or
   failing on a migration? A failed migration shows in the `deploy.yml` run in GitHub Actions.
4. Check Sentry for a new spike.
5. Write down what happened and what fixed it in the review log below.

### A key leaked

1. **Rotate first.** For the Supabase service role (secret) key: Supabase dashboard, Project Settings, API keys. Create a new
   secret key (or roll the service role key on older projects), put it in Vercel's Production env vars, redeploy, then revoke
   the old one. Do the same for any other leaked secret using the table in the [threat model](../security/THREAT-MODEL.md#8-secrets-plan).
2. Check Supabase logs for activity you did not cause: unexpected deletes, admin API calls, large reads.
3. Remove the key from the code. If it was committed, follow [I leaked a key](https://github.com/abdullahafaq/vibepatrol/blob/main/docs/I-LEAKED-A-KEY.md)
   to clean history. Rotating matters more than cleaning: assume anything that reached GitHub has been copied.
4. Find out how it got past CI (vibepatrol runs on every pull request) and add whatever check was missing.

### Restore the database

Option A, a bad day (data loss or a broken migration on production, Pro plan):

1. Pause writes: set the Vercel production env var `MAINTENANCE_MODE=1` and redeploy. The layout then shows "StudyBuddy is
   down for maintenance" and server actions refuse writes. (Built in M3.)
2. Supabase dashboard, Database, Backups: restore the most recent good daily backup. This replaces the live database, and
   bookings made since that backup are lost, so note the backup time first.
3. Check the data in the SQL editor (counts of profiles, upcoming bookings), then remove `MAINTENANCE_MODE` and redeploy.
4. Email affected hosts if bookings were lost.

Option B, the drill (once before launch, then once a term), restoring into your laptop so production is untouched:

```bash
supabase start
supabase db reset                       # local schema from migrations
supabase db dump --db-url "$PROD_DB_URL" --data-only --schema auth,public -f prod-data.sql
PGOPTIONS='-c session_replication_role=replica' \
  psql "postgresql://postgres:postgres@127.0.0.1:54322/postgres" -f prod-data.sql
```

`session_replication_role=replica` turns triggers off during the import, so the sign-up triggers do not run twice. Check row
counts against production, time the whole drill, record the date in section 6, then delete `prod-data.sql` (it holds personal data).

### Surprise bill

1. Open the provider's usage page and find which project or feature spent the money.
2. Lower the cap, revoke any key whose usage is not yours, and add the missing in-app limit.
3. Contact the provider's support: many will waive a first, clearly abusive bill if you act fast.

### Sign-in emails are not arriving

1. Check Resend's dashboard: were they sent, bounced, or rejected? Check the daily quota.
2. If sent but not received, ask a student to check junk folders, and check the DMARC reports. Contact university IT with the
   sending domain if their filter is blocking it.
3. Check Supabase Auth logs for rate-limit errors.

### A student is hoarding pods, or a note is abusive

Run these in the Supabase SQL editor (it runs as an admin, so RLS does not apply). Record what you did in the review log.

```sql
-- Who made the most bookings in the last 7 days?
select p.display_name, b.user_id, count(*) as bookings
from public.bookings b
join public.profiles p on p.id = b.user_id
where b.created_at > now() - interval '7 days'
group by p.display_name, b.user_id
order by bookings desc
limit 10;

-- Remove an abusive note.
update public.bookings set note = null where id = '<booking id>';

-- Take a pod out of action: cancel its future bookings, then hide it. Email the hosts returned.
update public.bookings set status = 'cancelled'
where room_id = '<pod id>' and status = 'confirmed' and starts_at > now()
returning id, user_id, starts_at;
update public.rooms set is_active = false where id = '<pod id>';
```

## 12. When to revisit this plan

- More than 100 sign-in emails a day, or more than 2,500 a month: move Resend to a paid plan.
- Production database over 400 MB, or Supabase CPU regularly above 70%: review indexes, then compute size.
- The university, a society or anyone else funds or runs StudyBuddy: move Vercel to Pro (commercial use).
- A second university or campus: new ADR (multi-tenancy changes RLS, time zones and email rules).
- Any paid API is added (for example AI features): new threat model section and spend caps before the first call.

## Assumptions to check

- [ ] `studybuddy.example` is a placeholder; buy the real domain before task M0.7.
- [ ] The Supabase CLI options used in the drill (`--data-only`, `--schema`) behave as described on the CLI version you install. Run the drill on staging first.
- [ ] The owner's email (for alerts) is a personal address with 2FA, not the university one that expires at graduation.

## Review log

| Date | Change | By |
|---|---|---|
| 2026-12-20 | First version, approved. | Project owner |
