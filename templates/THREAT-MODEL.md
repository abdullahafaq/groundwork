# Threat model: {{project_name}}

> **Status:** {{status}} · **Last updated:** {{date}} · **Phase:** 4 of 7 (Security)
> **Reads from:** [PRD](../product/PRD.md) · [Design](../design/DESIGN.md) · [Architecture](../architecture/ARCHITECTURE.md)

<!--
HOW TO FILL THIS IN (delete this comment block in the final document)

A threat model is a structured answer to four questions:
  1. What are we building?             (the architecture doc already answers this)
  2. What can go wrong?                 (sections 2 to 5 below)
  3. What are we going to do about it?  (mitigations, sections 5 to 13)
  4. Did we do a good enough job?       (the baseline checklist, section 14)

You do not need to be a security expert. You need to be honest and specific.

STRIDE in plain words. For every part of the app, ask six questions:

  S  Spoofing                 "Can someone pretend to be someone else?"
                              Example: logging in as another user, faking a webhook from Stripe.
  T  Tampering                "Can someone change data they should not be able to change?"
                              Example: editing another user's booking by changing an id in the request.
  R  Repudiation              "Could someone do something and we could not prove who did it?"
                              Example: a booking is deleted and there is no record of who deleted it.
  I  Information disclosure   "Can someone see data they should not see?"
                              Example: an API route returns every user's email address.
  D  Denial of service        "Can someone make the app unusable, or make it cost us a fortune?"
                              Example: a script calls the AI endpoint 50,000 times overnight.
  E  Elevation of privilege   "Can someone get powers they should not have?"
                              Example: a normal user sets "role": "admin" in their profile update.

Likelihood and impact are Low, Medium or High. Risk comes from the pair:

              Impact:  Low     Medium   High
  Likelihood High      Medium  High     High
  Likelihood Medium    Low     Medium   High
  Likelihood Low       Low     Low      Medium

Worked mini example (a recipe-sharing app with Supabase):

  | ID     | STRIDE | Threat                                                      | Asset           | L | I | Risk   | Mitigation                                             | Baseline       |
  |--------|--------|-------------------------------------------------------------|-----------------|---|---|--------|--------------------------------------------------------|----------------|
  | THR-01 | I      | A visitor reads private recipes by querying the table directly | Private recipes | H | M | High   | RLS on recipes: select only where is_public or owner   | SB-10 (VP005)  |
  | THR-02 | T      | A user edits someone else's recipe by changing the id        | Recipes         | M | M | Medium | RLS update policy: auth.uid() = owner_id               | SB-10, SB-13   |
  | THR-03 | D      | A bot spams "generate recipe" and runs up the AI bill        | Money           | H | H | High   | 20 generations per user per day, max_tokens 800, provider spend limit $20 | SB-21, SB-23 |
  | THR-04 | I      | The Anthropic key ends up in the browser bundle              | API key         | M | H | High   | Key only in server env, call model from a server route | SB-01, SB-22 (VP001, VP004) |

Notice: every threat has a concrete mitigation and a baseline id. "Be careful" is not a mitigation.
-->

## 1. Summary

<!-- Three to five lines. What we protect most, the top risks, and the three mitigations that matter most. Write this last. -->

{{summary}}

> **Why pros do this:** most security incidents in small apps are not clever hacks. They are a leaked key, a table anyone can read, or an endpoint anyone can call for free. Twenty minutes of thinking before you write code prevents most of them, and is far cheaper than fixing them after launch.

## 2. What we are protecting (assets)

<!-- An asset is anything that would hurt if it leaked, changed or disappeared. Always include: user accounts, user data, secrets/API keys, money (paid API usage, hosting bill), and the app's availability. Use the entities from DESIGN.md. -->

| Asset | Where it lives | Why it matters | Sensitivity |
|---|---|---|---|
| {{asset}} | {{location}} | {{why}} | {{High / Medium / Low}} |

## 3. Who is involved (actors)

<!-- Who uses or touches the system, including people who should not. Typical list: anonymous visitor, signed-in user, another signed-in user, admin/owner, third-party services (payments, email, AI provider), automated bots, an attacker with a stolen account. -->

| Actor | Trusted? | What they can reach |
|---|---|---|
| Anonymous visitor | No | {{public pages and endpoints}} |
| Signed-in user | Partly: only for their own data | {{...}} |
| {{actor}} | {{...}} | {{...}} |

## 4. Trust boundaries

<!-- A trust boundary is a line where data moves from something you do not control to something you do. Every arrow that crosses a boundary needs a check (auth, validation, rate limit). The browser is ALWAYS untrusted: anyone can edit the JavaScript, the requests and the local storage. Keep the diagram consistent with ARCHITECTURE.md. -->

```mermaid
flowchart LR
  subgraph Untrusted["Untrusted: the internet"]
    U["User's browser or app"]
    B["Bots and attackers"]
  end
  subgraph Ours["Trusted: our server side"]
    S["{{server_component}}"]
  end
  subgraph Data["Trusted: data stores"]
    D[("{{database}}")]
  end
  subgraph ThirdParty["Third parties"]
    X["{{third_party}}"]
  end
  U -- "HTTPS, auth token" --> S
  B -. "same requests, no good intentions" .-> S
  S -- "scoped queries" --> D
  S -- "server-side API key" --> X
```

| Boundary | What crosses it | Check at the boundary |
|---|---|---|
| Browser to server | {{requests, form data, files}} | {{auth, schema validation, rate limit}} |
| {{boundary}} | {{...}} | {{...}} |

## 5. Threats (STRIDE-lite)

<!-- Walk through each main user flow from DESIGN.md and each boundary above and ask the six STRIDE questions. Aim for 8 to 15 rows that are specific to THIS app. Every row needs a mitigation and, where one fits, a baseline id from section 14. Status is Planned, Done or Accepted (accepted means you knowingly live with it; say why). -->

| ID | STRIDE | Threat | Asset | L | I | Risk | Mitigation | Baseline | Status |
|---|---|---|---|---|---|---|---|---|---|
| THR-01 | {{S/T/R/I/D/E}} | {{a specific sentence: who does what to what}} | {{asset}} | {{L/M/H}} | {{L/M/H}} | {{Low/Medium/High}} | {{concrete control}} | {{SB-xx}} | Planned |

## 6. Authentication plan

<!-- Recommend a managed provider unless the user has a strong reason. Name the exact methods (email magic link, Google OAuth, passkeys...), how sessions are stored, and what happens on logout and password reset. -->

- **Provider:** {{auth_provider}}
- **Sign-in methods:** {{methods}}
- **Sessions:** {{how sessions are stored and how long they last}}
- **Email verification:** {{yes/no and how}}
- **Rate limits on auth:** {{limits}}
- **Account deletion:** {{how a user deletes their account and data}}

## 7. Authorisation rules (who can do what)

<!-- One row per entity from the data model in DESIGN.md. Be explicit about "own" vs "any". Then say where each rule is enforced: RLS policy, server middleware, or both. Example RLS for Supabase:

  alter table public.bookings enable row level security;
  create policy "read own bookings" on public.bookings
    for select using (auth.uid() = user_id);
  create policy "create own bookings" on public.bookings
    for insert with check (auth.uid() = user_id);

Without RLS enabled, the anon key in the browser can read and write the whole table. -->

| Entity | Read | Create | Update | Delete | Enforced by |
|---|---|---|---|---|---|
| {{entity}} | {{own / members of X / anyone signed in / public}} | {{...}} | {{...}} | {{...}} | {{RLS policy / server check}} |

**Roles:** {{list roles, for example user and admin, and how a user becomes admin. Admin is never set from the client.}}

## 8. Secrets plan

<!-- Every secret the app needs, from ARCHITECTURE.md. "Public?" is Yes only for values that are safe in the browser (they will be readable by anyone). Rotation says how to replace it if it leaks. -->

| Secret | Used by | Local | Preview and production | Public? | If it leaks |
|---|---|---|---|---|---|
| {{SECRET_NAME}} | {{server route / job}} | `.env.local` (git-ignored) | {{host}} secret store | No | {{where to rotate it}} |

Rules for this project:

1. Secrets are only ever read on the server, from environment variables.
2. Nothing secret goes behind a public prefix (`NEXT_PUBLIC_`, `VITE_`, `EXPO_PUBLIC_` and friends).
3. `.env.example` lists every variable name with no real values, and is the only env file in git.
4. If a secret leaks: rotate it at the provider first, then remove it from the code and history. Follow the runbook in [INFRA.md](../infra/INFRA.md).

## 9. Input validation

<!-- Name the schema library and where validation happens. List the riskiest inputs: free text, file uploads, anything that ends up in SQL, HTML, a URL fetch, or a prompt. -->

- **Library:** {{Zod / Pydantic / ...}}, run on the server for every request body, query string and form.
- **Risky inputs:** {{list with the limit or rule for each, for example "bio: max 500 chars, plain text only"}}
- **Output:** user and model content is rendered as text, never as HTML.

## 10. Data privacy

<!-- List every piece of personal data (PII): name, email, photo, location, course, messages, payment details... For each: why you need it, where it is stored, who can see it, how long you keep it. If you do not need it, do not collect it. Mention any obvious legal context (for example GDPR if you have users in the UK or EU) without giving legal advice. -->

| Personal data | Why we need it | Stored in | Who can see it | Kept for | How it is deleted |
|---|---|---|---|---|---|
| {{email address}} | {{sign-in}} | {{auth provider}} | {{the user, admins}} | {{until account deletion}} | {{account deletion flow}} |

## 11. Abuse cases

<!-- How would someone misuse a feature that works exactly as designed? Think spam, scraping, fake accounts, harassment, running up costs, using your app to send email or messages to strangers. One line each, with a counter-measure. -->

| Abuse case | Counter-measure |
|---|---|
| {{someone creates 1,000 accounts to hog all the slots}} | {{email verification, per-account limits, rate limit on sign-up}} |

## 12. Rate limits and spend caps

<!-- Anything that costs money per call needs both an in-app limit and a provider-side cap. Numbers, not adjectives. Provider caps are detailed in INFRA.md. -->

| Endpoint or feature | Limit | Why this number |
|---|---|---|
| {{POST /api/generate}} | {{20 per user per day, max_tokens 800}} | {{keeps worst-case cost under $X per user per month}} |

## 13. Dependencies, logging and backups

- **Dependencies:** lockfile committed, CI installs with `{{npm ci / uv sync --locked}}`, {{Dependabot / Renovate}} opens update pull requests weekly.
- **Automated safety scan:** [vibepatrol](https://github.com/abdullahafaq/vibepatrol) runs in CI with `npx --yes vibepatrol@latest --fail-on high` and blocks merges on high or critical findings.
- **We log:** {{request ids, user ids, errors, slow queries}}
- **We never log:** passwords, tokens, API keys, full request bodies, the content of private messages.
- **Backups:** {{summary; details and the restore test live in INFRA.md}}

## 14. Security baseline checklist

<!-- Copy every item from reference/security-baseline.md (in the groundwork plugin) here. Mark each one: Planned, Done, or N/A with a reason. Items tagged M0 must be Done before the first production deploy. Link threats to these ids in section 5. -->

{{baseline_checklist}}

## Assumptions to check

<!-- Anything you assumed instead of asking (Express mode), for example "assumed no payments in v1". Delete the section if empty. -->

- {{assumption}}

## Open questions

- {{question}}

## Review log

| Date | Change | By |
|---|---|---|
| {{date}} | First version | {{author}} |
