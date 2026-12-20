# {{project_name}}: architecture

Status: {{status}} · Owner: {{owner}} · Updated: {{date}} · Based on: PRD, design

## 1. Summary
{{architecture_summary}}

Project type: {{project_type}}.

## 2. System diagram
```mermaid
flowchart LR
    subgraph Client["User's device (untrusted)"]
        UI[{{client}}]
    end
    subgraph Platform["Our hosting"]
        APP[{{app_server}}]
    end
    subgraph Data["Managed services"]
        DB[({{database}})]
        AUTH[{{auth_provider}}]
    end
    UI -- HTTPS --> APP
    APP -- SQL over TLS --> DB
    UI -- sign-in --> AUTH
    APP -- verifies session --> AUTH
```

## 3. Components
| Component | Responsibility | Built with | Runs on |
|---|---|---|---|
| {{component}} | {{responsibility}} | {{technology}} | {{host}} |

## 4. Stack
| Layer | Choice | Why (for this project) | Instead of | ADR |
|---|---|---|---|---|
| Language | {{language}} | {{reason}} | {{alternative}} | 0002 |
| Framework | {{framework}} | {{reason}} | {{alternative}} | 0002 |
| Database | {{database}} | {{reason}} | {{alternative}} | 0002 |
| Auth | {{auth}} | {{reason}} | {{alternative}} | 0002 |
| Hosting | {{hosting}} | {{reason}} | {{alternative}} | 0002 |
| Validation | {{validation}} | {{reason}} | {{alternative}} | 0002 |
| Tests | {{testing}} | {{reason}} | {{alternative}} | 0002 |
| Lint and format | {{lint_format}} | {{reason}} | {{alternative}} | 0002 |

Versions are pinned by the lockfile.

## 5. Key flow
```mermaid
sequenceDiagram
    actor U as User
    participant C as {{client}}
    participant S as {{app_server}}
    participant D as {{database}}
    U->>C: {{user_action}}
    C->>S: {{request}}
    S->>S: Check session and permission, validate input
    S->>D: {{query}}
    D-->>S: {{result}}
    S-->>C: {{response}}
```

## 6. Data and auth
- **Database:** {{database_details}}
- **Schema changes:** {{migration_approach}}
- **Files:** {{file_storage_or_none}}
- **Auth:** {{auth_summary}} The full plan is in the threat model.

## 7. External services
| Service | Used for | Cost while small | If it is down |
|---|---|---|---|
| {{service}} | {{purpose}} | {{cost}} | {{failure_behaviour}} |

## 8. AI usage
- **Model and provider:** {{model_provider}}, called from the server only.
- **Prompts and evals:** {{prompts_path}} and {{evals_path}}.
- **Cost per request:** {{cost_per_request_with_sum}}
- **Limits:** {{rate_limit_max_input_and_spend_cap}}

## 9. Repo layout
```text
{{repo_tree}}
```

## 10. Limits
| Scale | What happens | What we would do |
|---|---|---|
| Up to 100 users | {{behaviour}} | Nothing. Ship. |
| Up to 10,000 | {{behaviour}} | {{action}} |
First thing to break: {{first_bottleneck}}

## 11. Decisions
| ADR | Title | Status |
|---|---|---|
| 0001 | Record architecture decisions | Accepted |
| 0002 | {{stack_decision_title}} | {{status}} |

## 12. Assumptions to check
- [ ] {{assumption}}

## 13. Open questions
| Question | Owner | Decide by |
|---|---|---|
| {{question}} | {{owner}} | {{when}} |
