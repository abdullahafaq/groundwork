# Threat model: {{project_name}}

Status: {{status}} · Updated: {{date}} · Based on: PRD, design, architecture

## 1. Summary
What matters most: {{top_assets}}. Top risks: {{top_three_risks}}. The three mitigations that matter most: {{top_three_mitigations}}.

## 2. Assets and actors
| Asset | Where it lives | Sensitivity |
|---|---|---|
| {{asset}} | {{location}} | {{High / Medium / Low}} |

Actors: anonymous visitor, signed-in user, another signed-in user, {{admin_role}}, {{third_parties}}, bots.

## 3. Trust boundaries
```mermaid
flowchart LR
  subgraph Untrusted["Untrusted: the internet"]
    U["Browser or app"]
    B["Bots and attackers"]
  end
  subgraph Ours["Trusted: our server side"]
    S["{{server_component}}"]
    D[("{{database}}")]
  end
  X["{{third_party}}"]
  U -- "HTTPS, session" --> S
  B -. "same requests" .-> S
  S -- "scoped queries" --> D
  S -- "server-side key" --> X
```
The browser or app is untrusted. Everything crossing a boundary is checked: {{checks}}.

## 4. Threats
| ID | STRIDE | Threat (who does what to what) | L | I | Risk | Mitigation | Baseline | Status |
|---|---|---|---|---|---|---|---|---|
| THR-01 | {{S/T/R/I/D/E}} | {{specific_threat}} | {{L/M/H}} | {{L/M/H}} | {{Low/Medium/High}} | {{concrete_control}} | {{SB-xx}} | Planned |

## 5. Authentication
Provider: {{auth_provider}}. Sign-in: {{methods}}. Sessions: {{session_handling}}. Email verification: {{verification}}. Account deletion: {{deletion}}.

## 6. Authorisation
| Entity | Read | Create | Update | Delete | Enforced by |
|---|---|---|---|---|---|
| {{entity}} | {{who}} | {{who}} | {{who}} | {{who}} | {{rls_or_server_check}} |

Roles: {{roles_and_how_admin_is_set}}. Admin is never set from the client.

## 7. Secrets
| Secret | Used by | Public? | If it leaks |
|---|---|---|---|
| {{SECRET_NAME}} | {{server_route}} | No | {{where_to_rotate}} |

Secrets are read on the server from environment variables. `.env.example` lists names only. Nothing secret goes behind a public prefix.

## 8. Input, privacy and abuse
- **Validation:** {{library}} on the server. Riskiest inputs: {{risky_inputs_with_limits}}.
- **Personal data:** {{pii_list_with_reason_storage_and_deletion}}
- **Abuse cases:** {{abuse_case_and_counter_measure}}

## 9. Limits and spend caps
| Feature | Limit | Why this number |
|---|---|---|
| {{endpoint_or_feature}} | {{number_per_user_per_day}} | {{worst_case_monthly_cost}} |

Monthly spend limit: {{spend_limit}}. Provider-side caps are in the infra plan.

## 10. Baseline status
Ids refer to the security baseline (SB-01 to SB-33).
- Done: {{done_ids_or_none}}
- N/A, with reason: {{na_ids_and_reasons_or_none}}
- Everything else is Planned. Items tagged M0 are tasks in milestone M0; the rest land by the end of M1.

Once there is code, run `npx vibepatrol@0.2.2`. It catches the common mistakes above, and CI runs it on every pull request. A clean scan does not mean the app is secure.

## 11. Assumptions to check
- [ ] {{assumption}}

## 12. Open questions
| Question | Owner | Decide by |
|---|---|---|
| {{question}} | {{owner}} | {{when}} |
