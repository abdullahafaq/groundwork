# {{project_name}}: design

Status: {{status}} · Owner: {{owner}} · Updated: {{date}} · Based on: `docs/product/PRD.md`

## 1. Overview
{{design_overview}} Primary device: {{primary_device}}.

## 2. Flows
### Flow 1: {{flow_name}} (covers {{story_ids}})
1. {{step}}
2. {{step}}

If it goes wrong: {{failure_path}}

```mermaid
flowchart TD
    A[{{start}}] --> B[{{step}}]
    B --> C{Worked?}
    C -- Yes --> D[{{success}}]
    C -- No --> E[Clear error and a way to retry]
```

## 3. Screens
| ID | Screen | Purpose | Stories | Empty | Loading | Error |
|---|---|---|---|---|---|---|
| SC-01 | {{screen}} | {{purpose}} | {{US-01}} | {{empty}} | {{loading}} | {{error}} |

## 4. Data model
```mermaid
erDiagram
    USER ||--o{ {{ENTITY}} : owns
    {{ENTITY}} {
        id id PK
        id user_id FK
        text {{field}}
        datetime created_at
    }
```

### {{Entity}}
| Field | Type | Required | Notes |
|---|---|---|---|
| id | id | Yes | Generated. |
| {{field}} | {{type}} | {{Yes / No}} | {{notes}} |

Owned by: {{owner_rule}}. Personal data: {{pii_or_none}}.

## 5. Actions
| ID | Action | Read / Write | Input | Output | Signed in? | Who may call it | Stories |
|---|---|---|---|---|---|---|---|
| AC-01 | {{action}} | {{R / W}} | {{input}} | {{output}} | {{Yes / No}} | {{who}} | {{US-01}} |

## 6. Edge cases
| Case | What the product does |
|---|---|
| {{case}} | {{behaviour}} |

## 7. Accessibility and copy
Accessibility: keyboard works everywhere, contrast meets WCAG AA, labels on every input and icon button, layout holds at 200% zoom. Exceptions: {{exceptions_or_none}}.
Voice: {{voice}}. Example error: "{{example_error}}" Example empty state: "{{example_empty}}"

## 8. Assumptions to check
- [ ] {{assumption}}

## 9. Open questions
| Question | Owner | Decide by |
|---|---|---|
| {{question}} | {{owner}} | {{when}} |
