# Security baseline

The non-negotiable checklist every groundwork project gets. It is short on purpose: these are the mistakes that actually sink small projects (leaked keys, open databases, surprise bills), not a full audit.

Each item has a stable id (`SB-01` to `SB-33`) so the threat model, the roadmap and code reviews can point at it. Where a check can be automated, the matching [vibepatrol](https://github.com/abdullahafaq/vibepatrol) rule id is listed, so `npx vibepatrol@0.2.2` catches it for you on every pull request.

> [!NOTE]
> A clean vibepatrol scan does not mean an app is secure. It means the most common beginner mistakes are not there. The items without a rule id still need a human (or a careful AI session) to check them.

## How to use this list

- The security phase (`/groundwork-security`) records the status of every item in the "Baseline status" section of `docs/security/THREAT-MODEL.md`: **Done**, **N/A (reason)**, and everything else **Planned**.
- "N/A" is allowed, but only with a reason. "We have no database" is a reason. "Later" is not.
- Items marked **M0** must be done before the first production deploy. The rest must be done before real users arrive (end of M1).

## Secrets and configuration

- [ ] **SB-01** **No secrets in source code.** API keys, passwords and tokens are read from environment variables on the server, never typed into a file. *How:* `process.env.ANTHROPIC_API_KEY` (Node) or `os.environ["ANTHROPIC_API_KEY"]` (Python). *vibepatrol:* `VP001`, `VP015`, `VP016`. **M0**
- [ ] **SB-02** **No secret behind a public prefix.** Variables starting with `NEXT_PUBLIC_`, `VITE_`, `EXPO_PUBLIC_`, `REACT_APP_`, `PUBLIC_`, `NUXT_PUBLIC_` or `GATSBY_` are copied into the browser bundle, so anyone can read them. Only values that are safe to publish go there (a Supabase URL and anon or publishable key, an analytics site id). *vibepatrol:* `VP002`. **M0**
- [ ] **SB-03** **`.env` files are git-ignored and never committed.** `.gitignore` covers `.env` and `.env.*` but keeps `.env.example`, which lists variable names with no values. *vibepatrol:* `VP003`, `VP011`. **M0**
- [ ] **SB-04** **No key files in the repo.** No `*.pem`, `*.key`, `id_rsa`, `service-account*.json` or Firebase admin SDK JSON in the project folder unless it is git-ignored, and ideally not in the folder at all. *vibepatrol:* `VP014`. **M0**
- [ ] **SB-05** **Production secrets live in the host's secret store,** separate for each environment (local, preview, production). Preview never uses production keys. If a key leaks, rotate it first, clean up second. *How:* see the "Key leaked" runbook in `docs/infra/INFRA.md` and [I leaked a key](https://github.com/abdullahafaq/vibepatrol/blob/main/docs/I-LEAKED-A-KEY.md). **M0**
- [ ] **SB-06** **Auth and session secrets are long and random.** At least 32 random bytes, generated with `openssl rand -base64 32`, never `secret`, `changeme` or a word. *vibepatrol:* `VP012`. **M0**

## Authentication (who are you?)

- [ ] **SB-07** **Use a managed auth provider** (Supabase Auth, Clerk, Auth.js with a provider, Firebase Auth). Do not store passwords yourself. If you must, use a slow password hash (argon2id or bcrypt), never plain SHA or MD5.
- [ ] **SB-08** **Sessions are safe by default.** Session cookies are `HttpOnly`, `Secure` and `SameSite=Lax` (or stricter). Tokens are not kept in `localStorage` unless the auth provider's own SDK does so by design. Logging out ends the session on the server.
- [ ] **SB-09** **Login, sign-up and password reset are rate limited,** and sign-up verifies email (or uses OAuth) so bots cannot create thousands of accounts.

## Authorisation and data access (what are you allowed to do?)

- [ ] **SB-10** **Every database table has access rules.** On Supabase that means Row Level Security is enabled on every table with explicit policies, for example `create policy "own rows" on public.notes for all using (auth.uid() = user_id);`. On a custom backend, every query is scoped to the current user. *vibepatrol:* `VP005`, `VP017`, `VP018`. **M0**
- [ ] **SB-11** **Admin keys stay on the server.** The Supabase `service_role` (or secret) key, database admin URLs and similar bypass all access rules, so they never appear in browser code. *vibepatrol:* `VP006`. **M0**
- [ ] **SB-12** **Firebase rules deny by default.** No `allow read, write: if true;` and no `".read": true` outside test mode. *vibepatrol:* `VP007`. **M0**
- [ ] **SB-13** **Authorisation is checked on the server for every request.** Hiding a button in the UI is not a security control. Changing `/notes/41` to `/notes/42` in the address bar must not show someone else's note (this bug is called IDOR: insecure direct object reference).

## Input and output

- [ ] **SB-14** **All input is validated on the server with a schema** (Zod in TypeScript, Pydantic in Python): types, lengths, allowed values. Client-side validation is for user experience only.
- [ ] **SB-15** **Database queries are parameterised.** Use the ORM, query builder or tagged templates (for example `` sql`select * from notes where id = ${id}` `` in postgres.js). Never glue user input into a SQL string. *vibepatrol:* `VP009`.
- [ ] **SB-16** **Untrusted content is never run or rendered as HTML.** No `eval`, no `new Function`, no `innerHTML` or `dangerouslySetInnerHTML` or `v-html` with user or model content. If you truly need user HTML (rich text), sanitise it with DOMPurify. *vibepatrol:* `VP010`.
- [ ] **SB-17** **File uploads are restricted:** allowed types and a size limit checked on the server, stored in a private bucket, served through short-lived signed URLs.

## Web and API

- [ ] **SB-18** **CORS allows only your own origins.** No `Access-Control-Allow-Origin: *` on an API that uses cookies or tokens. *vibepatrol:* `VP008`.
- [ ] **SB-19** **Debug mode is off in production,** and error pages shown to users are generic. Stack traces go to your error tracker, not the screen. *vibepatrol:* `VP013`. **M0**
- [ ] **SB-20** **HTTPS everywhere and basic security headers:** `Strict-Transport-Security`, `X-Content-Type-Options: nosniff`, `Referrer-Policy`, and `frame-ancestors` (or `X-Frame-Options`) to stop clickjacking. Add a Content Security Policy once the app is stable.
- [ ] **SB-21** **Public endpoints are rate limited,** especially auth endpoints and anything that costs you money per call (AI, email, SMS, file processing).

## AI and paid APIs

- [ ] **SB-22** **Model calls happen only on the server.** The browser calls your API route; your API route calls the model with a key from the environment. Never `dangerouslyAllowBrowser: true`. *vibepatrol:* `VP004`. **M0**
- [ ] **SB-23** **Spend is capped twice:** per user in your app (requests per day, `max_tokens` on every call) and at the provider (spend limit or prepaid credits with auto-reload off, plus a billing alert). Details live in `docs/infra/INFRA.md`. **M0**
- [ ] **SB-24** **Model output is treated as untrusted input.** Prompt injection is real: text a user pastes (or a web page the model reads) can tell the model to do things. Render output as text, validate any structured output with a schema, and never let a model run SQL, shell commands or payments without a server-side check.

## Dependencies, repo and CI

- [ ] **SB-25** **The lockfile is committed** (`package-lock.json`, `pnpm-lock.yaml`, `uv.lock`) and CI installs from it exactly (`npm ci`, `uv sync --locked`). **M0**
- [ ] **SB-26** **Dependency updates are automated** with Dependabot or Renovate, and security updates are merged within a week.
- [ ] **SB-27** **CI runs vibepatrol on every pull request** (`npx --yes vibepatrol@0.2.2 --fail-on high`) and `main` is protected: changes land through a pull request with green checks. **M0**
- [ ] **SB-28** **GitHub secret scanning and push protection are on.** They are free for public repositories and block most known key formats before they reach GitHub.

## Data and privacy

- [ ] **SB-29** **You collect only the personal data you need,** you know where each piece lives (see the privacy table in the threat model), and you can delete one user's data on request.
- [ ] **SB-30** **Logs never contain secrets or sensitive personal data:** no passwords, tokens, full card numbers, or the content of private messages. Log ids, not people.

## Backups and recovery

- [ ] **SB-31** **The database is backed up automatically, and you have restored a backup at least once** before launch. A backup you have never restored is a hope, not a backup.
- [ ] **SB-32** **There is a written runbook** for "site is down", "key leaked", "restore the database" and "surprise bill" in `docs/infra/INFRA.md`.

## Accounts

- [ ] **SB-33** **Two-factor authentication is on for every account that can touch production:** GitHub, the host, the database, the domain registrar, the AI provider, the email provider and the email inbox that can reset all of them. **M0**

## vibepatrol rule map

| vibepatrol rule | What it catches | Baseline item |
|---|---|---|
| `VP001` | Secret key hardcoded in code | SB-01 |
| `VP002` | Secret exposed through a public env variable | SB-02 |
| `VP003` | `.env` file can end up on GitHub | SB-03 |
| `VP004` | AI SDK called straight from the browser | SB-22 |
| `VP005` | Supabase table without Row Level Security | SB-10 |
| `VP006` | Supabase service role key used in browser code | SB-11 |
| `VP007` | Firebase rules let anyone read or write | SB-12 |
| `VP008` | CORS open to every website | SB-18 |
| `VP009` | SQL built by gluing strings together | SB-15 |
| `VP010` | Code that runs or renders untrusted input | SB-16 |
| `VP011` | Missing or thin `.gitignore` | SB-03 |
| `VP012` | Weak or hardcoded auth secret | SB-06 |
| `VP013` | Debug mode left on | SB-19 |
| `VP014` | Private key or credentials file in the project | SB-04 |
| `VP015` | Database URL with a password in it | SB-01 |
| `VP016` | Hardcoded password | SB-01 |
| `VP017` | Row Level Security policy with `USING (true)` | SB-10 |
| `VP018` | ORM table without Row Level Security | SB-10 |

Run it locally at any time:

```bash
npx vibepatrol@0.2.2            # scan the current folder
npx vibepatrol@0.2.2 explain VP005   # plain-English walkthrough of one rule
```

## The M0 minimum

If you only have an hour before your first deploy, do these: SB-01, SB-02, SB-03, SB-04, SB-05, SB-06, SB-10, SB-11, SB-12, SB-19, SB-22, SB-23, SB-25, SB-27, SB-33. Everything else goes into the M1 plan with a task each.
