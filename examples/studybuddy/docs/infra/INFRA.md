# Infrastructure plan: StudyBuddy

Status: Approved · Updated: 2026-12-20 · Based on: architecture, threat model

## 1. Summary
The app runs on Vercel in London and the database on Supabase in London. Every pull request gets a preview deploy against a staging database; merging to `main` runs migrations on staging, then production, then deploys. Cost is about 1 dollar a month while building and about 26 dollars a month during the pilot, inside the 30 pound budget.

## 2. Environments
| | Local | Preview | Production |
|---|---|---|---|
| Purpose | Building | Checking each pull request | Real students |
| URL | `http://localhost:3000` | Vercel preview URL per push | `https://studybuddy.example` |
| Database | Local Supabase in Docker, rebuilt from migrations and seed | Supabase project `studybuddy-staging` | Supabase project `studybuddy-prod` |
| Secrets from | `.env.local` | Vercel Preview settings (staging values) | Vercel Production settings |
| Deployed by | You, `npm run dev` | Vercel, automatically | GitHub Actions `deploy.yml` on merge to `main`, after migrations |

Preview deploys share one staging database that holds only seed data and test accounts. Production data is never copied to staging or laptops.

## 3. Hosting
| Component | Service | Plan | Region | Why |
|---|---|---|---|---|
| Web app | Vercel | Hobby until the pilot; Pro if the university gets involved | `lhr1` (London) | Preview per pull request, next to the database |
| Staging database | Supabase | Free | `eu-west-2` (London) | May pause when idle |
| Production database | Supabase | Free until M3, then Pro | `eu-west-2` (London) | Pro gives daily backups and no pausing; UK data stays in the UK |
| Email | Resend | Free | n/a | Supabase's built-in email is for testing only |
| Errors, uptime | Sentry (EU region), UptimeRobot | Free | n/a | Errors from day one; `/api/health` pinged every 5 minutes |

Plan terms that matter: Vercel Hobby is for non-commercial use, so a university-backed service needs Pro. Free Supabase projects pause after about a week without activity.

## 4. CI/CD
| Step | Command | Blocks merge? |
|---|---|---|
| Install | `npm ci` | Yes |
| Lint | `npm run lint` | Yes |
| Typecheck | `npm run typecheck` | Yes |
| Test | `npm test`, and `supabase test db` in a second job | Yes |
| Build | `npm run build` | Yes |
| Safety scan | `npx --yes vibepatrol@latest --fail-on high` | Yes |
| Preview deploy | Vercel | No |
| Production deploy | `deploy.yml`: migrate staging, migrate production, deploy | n/a |

`main` is protected: a pull request and green checks are required. `vercel.json` turns off Vercel's own deploy of `main` so production only ships through `deploy.yml`.

## 5. Database and backups
- **Migrations:** Supabase CLI files in `supabase/migrations/`, reviewed in pull requests, applied by `deploy.yml`, never by hand. For about a minute per deploy the old code runs against the new schema, so migrations only add; removing something takes two pull requests. Never edit a merged migration.
- **Seed data:** `supabase/seed.sql` holds the six pods and four courses, nothing personal.

| What | How | How often | Kept for | Last restore test |
|---|---|---|---|---|
| Production database, before the pilot | Nothing to back up: no real users yet | n/a | n/a | n/a |
| Production database, from M3 | Supabase Pro daily backups | Daily | 7 days | Staging drill in M1.8, production drill before launch (M3), then once a term |
| Code, migrations, seed, docs | Git on GitHub | Every push | Forever | n/a |

## 6. Observability
| Need | Tool | Alerts go to |
|---|---|---|
| Errors | Sentry, default personal data off | Owner's email |
| Uptime | UptimeRobot on `GET /api/health` | Owner's email and phone |
| Logs | Vercel and Supabase logs | n/a |

The PRD metrics come from weekly SQL queries, so there is no analytics script and students are not tracked.

## 7. Cost
Usage assumptions: about 4 sign-in emails per active student per month; prices are approximate list prices noted on 2026-12-20, so check each pricing page before relying on them.

| Service | 0 users | 100 users | 10,000 users | Notes |
|---|---|---|---|---|
| Vercel | 0 | 0 | 20 (Pro) | Hobby is non-commercial |
| Supabase | 0 | 25 (production on Pro) | 25 to 60 | Staging stays free |
| Resend | 0 | 0 | 20 (Pro) | Free tier is 100 emails a day |
| Sentry, UptimeRobot, domain | about 1 | about 1 | 1 to 27 | |
| **Total per month** | **about 1** | **about 26** | **about 66 to 127** | The pilot fits the 30 pound budget |

First limit to bite: Resend's free 100 emails a day. Inviting 100 or more students at once could exceed it, so invite one course per day in launch week.

## 8. Spend caps and alerts
Until M3 no account has a payment card except the domain registrar, which is the simplest cap there is.

| Service | Type | Monthly limit | Alert at | Where to set it | Done |
|---|---|---|---|---|---|
| Supabase (from M3) | Hard cap: Spend Cap on, the Pro default | 25 | Usage emails at 80% | Organisation settings, Billing | [ ] |
| Vercel (if on Pro) | Hard limit that pauses production | 30 | 50%, 75%, 100% | Team settings, Spend Management | [ ] |
| Resend | Fixed plan | 0, later 20 | Usage emails | Dashboard, Usage | [ ] |
| Domain | Auto-renew with a reminder | about 10 pounds a year | 30 days before | Registrar settings | [ ] |

## 9. Domain and HTTPS
Domain `studybuddy.example` at the registrar with auto-renew and two-factor on. DNS points the apex to Vercel. HTTPS is automatic. Resend sends from the same domain with SPF, DKIM and DMARC records so sign-in emails reach inboxes.

## 10. Runbook
**Site is down**
1. Check the uptime alert and the Vercel and Supabase status pages.
2. If the latest deploy is newer than the last good one, promote the previous deployment in Vercel.
3. Check Sentry and the Supabase dashboard for quota or connection errors.

**A key leaked**
1. Rotate first: create a new key, set it in Vercel for every environment, redeploy, revoke the old one. For the service role key, rotate in Supabase, Project Settings, API keys.
2. Check the provider's usage page for activity you did not cause.
3. Remove the key from code and history. Assume anything that reached GitHub was copied.

**Restore the database**
1. In Supabase, Database, Backups, restore to a new project.
2. Point a preview at it and check the data before switching production.

**Surprise bill**
1. Find which service and project spent the money.
2. Revoke the key if the usage is not yours, lower the cap, add the missing limit.
3. Contact support: many providers waive a first, clearly abusive bill.

## 11. Revisit when
More than 500 students, the university runs the service (commercial use), the database passes 500 MB, or monthly spend passes 50.

## 12. Assumptions to check
- [ ] A free Resend plan is enough for the pilot with staggered invites.
- [ ] Supabase Pro can be paid from the 30 pound monthly budget before M3.
