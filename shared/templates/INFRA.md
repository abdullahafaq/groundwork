# Infrastructure plan: {{project_name}}

Status: {{status}} · Updated: {{date}} · Based on: architecture, threat model

## 1. Summary
{{where_it_runs_how_it_deploys_and_monthly_cost_at_launch}}

## 2. Environments
| | Local | Preview | Production |
|---|---|---|---|
| Purpose | Building | Checking each pull request | Real users |
| URL | `http://localhost:{{port}}` | {{per_pr_url}} | {{production_url}} |
| Database | {{local_or_dev}} | {{preview_db}} | {{production_db}} |
| Secrets from | `.env.local` | {{host}} preview settings | {{host}} production settings |
| Deployed by | You, `{{dev_command}}` | Automatically per pull request | Automatically on merge to `main` |

Preview never uses production data or keys.

## 3. Hosting
| Component | Service | Plan | Region | Why |
|---|---|---|---|---|
| {{component}} | {{service}} | {{plan}} | {{region}} | {{reason}} |

Plan terms that matter: {{commercial_use_sleeping_or_pausing_rules}}.

## 4. CI/CD
| Step | Command | Blocks merge? |
|---|---|---|
| Install | `{{install_command}}` | Yes |
| Lint | `{{lint_command}}` | Yes |
| Typecheck | `{{typecheck_command}}` | Yes |
| Test | `{{test_command}}` | Yes |
| Build | `{{build_command}}` | Yes |
| Safety scan | `npx --yes vibepatrol@latest --fail-on high` | Yes |
| Preview deploy | {{host}} | No |
| Production deploy | {{host}}, on merge to `main` | n/a |

`main` is protected: a pull request and green checks are required.

## 5. Database and backups
- **Migrations:** {{tool}}, files in git, applied by `{{command}}`, never by hand in production.
- **Seed data:** {{seed_approach}}

| What | How | How often | Kept for | Last restore test |
|---|---|---|---|---|
| {{database}} | {{provider_backups_or_export}} | {{daily}} | {{days}} | {{date_or_before_launch}} |

## 6. Observability
| Need | Tool | Alerts go to |
|---|---|---|
| Errors | {{tool}} | {{email}} |
| Uptime | {{tool}} | {{email}} |
| Logs | {{host_logs}} | n/a |

No personal data goes to these tools.

## 7. Cost
Usage assumptions: {{usage_assumptions}}

| Service | 0 users | 100 users | 10,000 users | Notes |
|---|---|---|---|---|
| {{service}} | {{cost}} | {{cost}} | {{cost}} | {{source_or_estimate}} |
| **Total per month** | **{{total}}** | **{{total}}** | **{{total}}** | |

First free-tier limit to bite: {{service_limit_and_what_happens}}.

## 8. Spend caps and alerts
| Service | Type | Monthly limit | Alert at | Where to set it | Done |
|---|---|---|---|---|---|
| {{service}} | {{hard cap / alert only / prepaid}} | {{limit}} | {{50_percent}} | {{console_path}} | [ ] |

In-app limits from the threat model: {{in_app_limits}}.

## 9. Domain and HTTPS
Domain {{domain}} at {{registrar}}, auto-renew and two-factor on. DNS: {{dns}}. HTTPS is automatic on {{host}}. Email sending: {{provider_spf_dkim_dmarc_or_none}}.

## 10. Runbook
**Site is down**
1. Check the uptime alert and {{status_page}}.
2. Check the latest deploy. If it is newer than the last good one, roll back: {{rollback_steps}}.
3. Check the error tracker and the database dashboard.

**A key leaked**
1. Rotate first: create a new key, set it in {{host}} for every environment, redeploy, revoke the old one.
2. Check the provider's usage page for activity you did not cause.
3. Remove the key from code and history. Assume anything that reached GitHub was copied.

**Restore the database**
1. {{restore_steps}}
2. Point a preview at the restored copy and check it before switching production.

**Surprise bill**
1. Find the key, project or endpoint that spent the money.
2. Revoke the key if the usage is not yours, lower the cap, add the missing in-app limit.
3. Contact support: many providers waive a first, clearly abusive bill.

## 11. Revisit when
{{triggers_users_database_size_spend_first_paying_customer}}

## 12. Assumptions to check
- [ ] {{assumption}}
