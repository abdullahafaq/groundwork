# {{project_name}}: architecture

<!--
groundwork guidance (delete these comments once the document is filled in):
- This is the "how": which parts exist, what each one does, what they are built with, and why.
- It must agree with docs/design/DESIGN.md (every action in the design has a home here) and with the scaffold
  (the stack table here is exactly what gets installed). If they disagree, this document wins and the others get fixed.
- Every significant choice gets an ADR in docs/architecture/adr/. This document summarises; the ADRs hold the reasoning.
- Prefer boring, well-documented technology and managed services. Fewer moving parts beats cleverness.
-->

| Field         | Value                                                    |
|---------------|----------------------------------------------------------|
| Status        | {{status}}                                               |
| Owner         | {{owner}}                                                |
| Last updated  | {{date}}                                                 |
| Based on      | `docs/product/PRD.md`, `docs/design/DESIGN.md`           |

> **Why pros do this:** architecture written down is architecture you can argue with. When the next person (or the next AI
> session) wants to add a new database "because it's faster", this page and its ADRs explain why there is only one.

## 1. Summary

<!-- One paragraph a newcomer can read in 30 seconds: what runs where and how a request flows.
     Example: "A Next.js app hosted on Vercel serves the UI and runs all server logic. Data lives in a Supabase Postgres
     database protected by row-level security. Supabase Auth handles sign-in. There are no other servers." -->

{{architecture_summary}}

## 2. Project type and principles

- **Project type:** {{project_type}} <!-- web app, API/backend, mobile app, CLI, AI/LLM app, browser extension, data/ML notebook, game, static site -->
- **Principles we follow:**
  1. Choose boring technology: proven tools with good docs and large communities.
  2. Fewest moving parts: one app, one database, until there is a measured reason for more.
  3. Managed services over self-hosting: let someone else patch servers and run backups.
  4. {{extra_principle}}

## 3. System diagram

<!-- Show every box that runs code or stores data, plus external services. Label arrows with what flows along them.
     Mark the trust boundary between the user's device and your servers. -->

```mermaid
flowchart LR
    subgraph Client["User's device (untrusted)"]
        UI[{{client}}]
    end
    subgraph Platform["Our hosting"]
        APP[{{app_server}}]
    end
    subgraph Data["Managed data services"]
        DB[({{database}})]
        AUTH[{{auth_provider}}]
    end
    EXT[{{external_service}}]

    UI -- HTTPS --> APP
    APP -- SQL over TLS --> DB
    UI -- sign-in --> AUTH
    APP -- verifies session --> AUTH
    APP -- API call with server-side key --> EXT
```

## 4. Components

| Component        | Responsibility                         | Built with        | Runs on           |
|------------------|----------------------------------------|-------------------|-------------------|
| {{component}}    | {{responsibility}}                     | {{technology}}    | {{host}}          |

## 5. Stack

<!-- One row per layer. "Why" is one honest sentence tied to this project (the PRD's constraints, the team's skills, the free tier),
     not a generic sales pitch. "Instead of" names the main alternative that was considered. Versions: write "current stable"
     here and let the scaffold phase pin exact versions in the lockfile. -->

| Layer              | Choice            | Why (for this project)              | Instead of          | ADR   |
|--------------------|-------------------|-------------------------------------|---------------------|-------|
| Language           | {{language}}      | {{reason}}                          | {{alternative}}     | 0002  |
| Framework          | {{framework}}     | {{reason}}                          | {{alternative}}     | 0002  |
| Database           | {{database}}      | {{reason}}                          | {{alternative}}     | 0002  |
| Auth               | {{auth}}          | {{reason}}                          | {{alternative}}     | 0002  |
| Hosting            | {{hosting}}       | {{reason}}                          | {{alternative}}     | 0002  |
| Styling / UI       | {{styling}}       | {{reason}}                          | {{alternative}}     | 0002  |
| Validation         | {{validation}}    | {{reason}}                          | {{alternative}}     | 0002  |
| Testing            | {{testing}}       | {{reason}}                          | {{alternative}}     | 0002  |
| Lint / format      | {{lint_format}}   | {{reason}}                          | {{alternative}}     | 0002  |
| CI                 | {{ci}}            | {{reason}}                          | {{alternative}}     | 0002  |
| Error tracking     | {{monitoring}}    | {{reason}}                          | {{alternative}}     | 0002  |

> **Why pros do this:** a stack table with reasons stops "resume-driven development". If a choice cannot be justified in one
> sentence about *this* project, it probably should not be in the stack.

## 6. Key flow, end to end

<!-- Walk the single most important user flow (from DESIGN.md) through the components. This catches missing pieces. -->

```mermaid
sequenceDiagram
    actor U as User
    participant C as {{client}}
    participant S as {{app_server}}
    participant D as {{database}}
    U->>C: {{user_action}}
    C->>S: {{request}}
    S->>S: Check session and permissions, validate input
    S->>D: {{query}}
    D-->>S: {{result}}
    S-->>C: {{response}}
    C-->>U: {{what_the_user_sees}}
```

## 7. Data storage

- **Primary database:** {{database_details}}
- **Schema changes:** {{migration_approach}} <!-- e.g. "SQL migration files in supabase/migrations, applied by CI, never by hand in production" -->
- **File storage:** {{file_storage}} <!-- or "None in v1" -->
- **Caching:** {{caching}} <!-- usually "None in v1. Add only when a measured page is slow." -->

## 8. Authentication and authorisation (summary)

<!-- Two or three lines only. The full plan lives in docs/security/THREAT-MODEL.md. -->

{{auth_summary}}

## 9. External services

| Service           | Used for            | Free tier / cost (general)    | If it is down or slow           |
|-------------------|---------------------|-------------------------------|---------------------------------|
| {{service}}       | {{purpose}}         | {{cost}}                      | {{failure_behaviour}}           |

## 10. AI and LLM usage

<!-- Delete this section if the project does not call a language model. Otherwise every line is required. -->

- **Model and provider:** {{model_provider}} (called only from the server; the API key never reaches the browser or app bundle)
- **Streaming:** {{streaming}}
- **Prompts:** stored as versioned files in `{{prompts_path}}`, not hard-coded strings scattered through the code
- **Evals:** a small set of real example inputs and expected qualities in `{{evals_path}}`, run before changing a prompt or model
- **Cost per request (estimate):** {{cost_per_request}} <!-- input tokens x price + output tokens x price; show the sum -->
- **Abuse and spend controls:** {{spend_controls}} <!-- per-user rate limit, max input length, provider spend cap -->

## 11. Repository layout

```text
{{repo_tree}}
```

## 12. Limits and how it scales

<!-- Be honest about what breaks first. Beginners over-engineer for millions of users and under-plan for the first 100. -->

| Scale            | What happens                                   | What we would do                      |
|------------------|------------------------------------------------|---------------------------------------|
| 0 to 100 users   | {{behaviour}}                                  | Nothing. Ship.                        |
| 100 to 10,000    | {{behaviour}}                                  | {{action}}                            |
| 10,000+          | {{behaviour}}                                  | {{action}}                            |

**First bottleneck we expect:** {{first_bottleneck}}

## 13. Decisions

<!-- Index of every ADR. Add a row each time a new ADR is written. -->

| ADR  | Title                                  | Status   |
|------|----------------------------------------|----------|
| 0001 | Record architecture decisions          | Accepted |
| 0002 | {{stack_decision_title}}               | Accepted |

## 14. Assumptions to check

- [ ] {{assumption}}

## 15. Open questions

| Question       | Owner      | Decide by       |
|----------------|------------|-----------------|
| {{question}}   | {{owner}}  | {{decide_by}}   |

## Change log

| Date      | Change                     |
|-----------|----------------------------|
| {{date}}  | First draft.               |
