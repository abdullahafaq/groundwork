# Stack defaults

Recommended stacks per project type, chosen to be boring on purpose. The groundwork-stack skill picks from this file unless the
user has a good reason to choose something else.

Last reviewed: December 2026.

> [!WARNING]
> Pricing, free tiers and plan rules change often. Everything below is described in general terms on purpose. Before the user
> commits to a provider, tell them to check its current pricing page, and write "checked on <date>" next to any number you put
> in `docs/infra/INFRA.md`.

## How to use this file

1. **Classify the project** with the table below. If it fits two types, pick the one that describes where users spend their time
   (an AI chat app used in the browser is an "AI/LLM app", which builds on the web app stack).
2. **Start from the default** for that type.
3. **Bend it to the user, not to fashion.** The strongest reason to deviate is "I already know X". A beginner who knows Python
   should not learn TypeScript and a new framework at the same time as building their first product. Other good reasons: a hard
   platform requirement, a course or employer that mandates a tool, or a constraint in the PRD (budget, data location, offline use).
4. **Show the trade-off.** Present the default plus 1 or 2 alternatives from that type's table, with when each fits.
5. **Never write version numbers from memory.** Say "current stable" (or "current LTS" for Node.js) in the docs. The scaffold
   phase uses the official generator or checks the registry (for example `npm view next version`) and the lockfile pins the result.

| If the user describes... | Project type |
|---|---|
| A website people sign in to and use: dashboards, bookings, marketplaces, social features | [Web app](#1-web-app-full-stack) |
| A site that mostly shows content: portfolio, blog, docs, landing page | [Static site](#2-static-site) |
| A service other programs call, a backend for an existing frontend, webhooks, a bot | [API or backend](#3-api-or-backend) |
| Something people install from the App Store or Google Play | [Mobile app](#4-mobile-app) |
| A tool run in the terminal | [CLI](#5-cli-tool) |
| Chat, summarising, generating, extracting or searching with a language model | [AI/LLM app](#6-aillm-app) |
| Something that changes or adds to web pages in the browser | [Browser extension](#7-browser-extension) |
| Analysing data, training a model, a research or coursework notebook | [Data or ML notebook](#8-data-or-ml-notebook) |
| A game | [Game](#9-game) |

## Principles

- **Choose boring technology.** Proven tools have answers on page one of search results, stable APIs and AI assistants that know
  them well. Novelty is a cost you pay every day.
- **Fewest moving parts.** One app, one database, one host. Every extra service is another login, bill, outage and thing to learn.
  Add a queue, cache, search engine or second database only when a measured problem demands it.
- **Managed over self-hosted.** Do not run your own database server, auth system or mail server. Let a provider patch, back up
  and scale it.
- **Postgres by default** for anything with users and relationships between data. SQLite for single-user, local or embedded
  tools. Avoid a document database (like MongoDB) as the default for relational data such as users, bookings and orders.
- **TypeScript over JavaScript** for anything bigger than a script. The type checker catches the mistakes beginners and AI
  assistants make most often.
- **Do not build auth yourself.** Use a managed provider or a well-maintained library. Password storage, sessions and account
  recovery are easy to get subtly wrong.
- **Free tier first, with a spend cap.** Start free, set a billing alert and a hard limit where the provider allows it.

## Cross-cutting defaults (every project)

| Need | Default | Why | Notes |
|---|---|---|---|
| Version control | Git + GitHub | Industry standard, free private repos, built-in CI and security alerts | |
| CI | GitHub Actions | Lives next to the code, free for public repos, a monthly free allowance for private ones | |
| Dependency updates | Dependabot | Built into GitHub, opens pull requests for outdated or vulnerable packages | Renovate if you need more control |
| Error tracking | Sentry | Free developer tier, SDKs for nearly every stack | Add in M0 so you see errors from day one |
| Uptime check | UptimeRobot or Better Stack | Free tiers ping your site and email you when it is down | |
| Transactional email | Resend | Simple API, free tier for low volume | Postmark is a solid alternative |
| Payments | Stripe | Excellent docs, test mode with fake cards | Build everything in test mode first. Usually not in v1. |
| Rate limiting | Upstash Ratelimit (serverless Redis) | Works on serverless hosts, free tier | Or a database table for very low traffic |
| Product analytics | PostHog or Plausible | PostHog has a free tier; Plausible is paid and very privacy-friendly | Only if the PRD has a metric that needs it |
| Secrets | The host's environment variable store | Secrets never live in the repo | `.env` locally, listed in `.gitignore` |

## 1. Web app (full-stack)

**Default: Next.js (App Router) + TypeScript + Supabase + Vercel**

| Layer | Choice | Why |
|---|---|---|
| Framework | Next.js (App Router), TypeScript | One codebase for pages and server logic; huge community; first-class on Vercel |
| Database | Supabase Postgres | Real Postgres, managed, with a dashboard; plain SQL migrations |
| Auth | Supabase Auth | Email, magic link and social sign-in built in; ties directly into row-level security |
| Authorisation | Postgres row-level security (RLS) | The database itself refuses rows a user should not see, even if app code has a bug |
| Hosting | Vercel | Push to GitHub and it deploys; preview URL for every pull request |
| Styling | Tailwind CSS, optionally shadcn/ui components | Fast to build consistent UI; components are copied into your repo, so you own them |
| Validation | Zod | One schema validates form input and server input, and gives you TypeScript types |
| Tests | Vitest (unit), Playwright (end-to-end, from M1) | Fast, modern, well documented |
| Lint/format | ESLint + Prettier | The most common setup; every editor supports it |

**Typical cost:** free while small. Vercel's free Hobby plan is for personal, non-commercial projects; a commercial product
needs a paid plan. Supabase's free tier covers a small database and a couple of projects, and free projects can be paused after
a stretch of inactivity. Expect a modest monthly cost per service once you have paying users or need guarantees.

**Do not use this when:**
- You need long-running background work (video processing, large imports). Serverless functions have time limits; add a worker
  host or pick the API stack below for that part.
- You need heavy real-time features (multiplayer editing, live games). Supabase Realtime covers light cases; beyond that, plan
  a dedicated service.
- The team already knows Django, Rails or Laravel well. Use that instead (see alternatives).

| Alternative | Pick it when |
|---|---|
| Django + Postgres (on Render or Railway) | You know Python. Batteries included: admin panel, auth, ORM, migrations. |
| Ruby on Rails or Laravel | You know Ruby or PHP. Both are mature, productive and boring in the best way. |
| Vite + React (single-page app) + Supabase | No SEO needs, everything behind a login, and you want the simplest possible frontend. Host on Vercel, Netlify or Cloudflare Pages. |
| SvelteKit + Supabase | You prefer Svelte. Smaller ecosystem than React, but simple and pleasant. |
| Neon (Postgres) + Drizzle ORM + Clerk or Better Auth | You want the database and auth from separate providers, or authorisation in app code instead of RLS. |

## 2. Static site

**Default: Astro + Cloudflare Pages (or Netlify, or Vercel)**

| Layer | Choice | Why |
|---|---|---|
| Framework | Astro | Ships plain HTML by default, so pages are fast; content in Markdown; add interactive islands only where needed |
| Hosting | Cloudflare Pages | Generous free tier, global CDN, deploys from GitHub |
| Forms | A form service or a single serverless function | Avoids running a server for one contact form |

**Typical cost:** free for most personal and small business sites. You pay for the domain name.

**Do not use this when:** people need to sign in and save data. That is a web app.

| Alternative | Pick it when |
|---|---|
| Plain HTML and CSS on GitHub Pages | A single page, or you are learning the basics. Free. |
| Hugo | You want a very fast single-binary generator and do not need JavaScript components. |
| Next.js (static export) | The site will grow into a web app soon and you want one framework. |

## 3. API or backend

**Default: pick the language you know.**

| Layer | Python default | TypeScript default |
|---|---|---|
| Framework | FastAPI | Fastify (or Hono for edge and serverless hosts) |
| Validation | Pydantic (built into FastAPI) | Zod |
| Database | Postgres (Supabase or Neon) | Postgres (Supabase or Neon) |
| Database access and migrations | SQLAlchemy + Alembic | Drizzle ORM + drizzle-kit migrations |
| Tests | pytest | Vitest |
| Lint/format | Ruff | ESLint + Prettier |
| Type checking | mypy | TypeScript compiler (`tsc --noEmit`) |
| Package manager | uv | npm (pnpm is a fine upgrade) |
| Hosting | Render, Railway or Fly.io (container or native build) | Same, or Cloudflare Workers for Hono |
| API docs | OpenAPI, generated automatically by FastAPI | OpenAPI via a Fastify plugin |

**Typical cost:** many hosts offer a free or trial tier, but free web services often sleep when idle (the first request after a
pause is slow) and free databases may be time-limited. Small always-on services usually cost a few dollars a month.
Check current terms.

**Do not use this when:** the only client is your own web frontend. Put the logic in the web app's server code instead and skip a
whole service.

| Alternative | Pick it when |
|---|---|
| Django REST Framework | You want Django's admin and auth alongside the API. |
| Go (standard library `net/http` + `sqlc`) | You need a small, fast single binary and know Go. |
| Supabase alone (auto-generated APIs + RLS + Edge Functions) | The API is mostly CRUD on your own data; you may not need a custom backend at all. |

## 4. Mobile app

**Default: Expo (React Native) + TypeScript + Expo Router + Supabase**

| Layer | Choice | Why |
|---|---|---|
| Framework | Expo (React Native), TypeScript | One codebase for iOS and Android; run on your phone in minutes with Expo Go |
| Navigation | Expo Router | File-based routing, the Expo default |
| Backend | Supabase (database, auth, storage, RLS) | No server to run; same reasoning as the web app |
| Builds and releases | EAS Build and EAS Submit | Builds iOS apps in the cloud, so you do not need a Mac for every build |
| Over-the-air fixes | EAS Update | Ship JavaScript fixes without a full store review |
| Tests | Jest + React Native Testing Library | The standard pairing for React Native |

**Typical cost:** Expo has a free tier with a limited number of cloud builds per month. Publishing costs money regardless of
stack: Apple charges a yearly developer fee and Google Play charges a one-time registration fee. App store review adds days,
not hours, to each release.

**Do not use this when:**
- The app is mostly forms and content and does not need the app stores. A responsive web app or PWA (installable website)
  ships faster and costs nothing to publish.
- You need heavy 3D, AR or deep platform features from day one. Consider native (SwiftUI for iOS, Kotlin with Jetpack Compose
  for Android) for a single platform.

| Alternative | Pick it when |
|---|---|
| Responsive web app or PWA | No store presence needed; fastest route to real users. |
| Flutter | You prefer Dart or need highly custom, pixel-identical UI on both platforms. |
| Native SwiftUI or Kotlin | One platform only, or platform-specific features are the product. |

## 5. CLI tool

**Default: pick the language you know, and match where your users already are.**

| Layer | Python | TypeScript | Go |
|---|---|---|---|
| Argument parsing | Typer | commander | Cobra |
| Packaging | uv, published to PyPI | npm package with a `bin` entry | GoReleaser |
| How users run it | `uvx your-tool` or `pipx install` | `npx your-tool` | Download a single binary, or Homebrew |
| Tests | pytest | Vitest | `go test` |
| Lint/format | Ruff | ESLint + Prettier | `gofmt` + `go vet` |
| Type checking | mypy | `tsc --noEmit` | Built into the compiler |

**Typical cost:** free. PyPI, npm and GitHub Releases cost nothing to publish to.

**Rules of thumb:** exit with a non-zero code on failure, print errors to stderr, support `--help` and `--version`, and never
print secrets. Pick Go when users should not need any runtime installed.

**Do not use this when:** your users are not comfortable in a terminal. Build a small web app instead.

## 6. AI/LLM app

**Default: the web app stack (section 1) + the Vercel AI SDK or the model provider's official SDK.**

| Layer | Choice | Why |
|---|---|---|
| Base | Next.js + Supabase + Vercel | Same reasons as the web app |
| Model calls | Vercel AI SDK, or the provider's official TypeScript SDK | Streaming, tool calls and structured output with little code; easy to swap providers |
| Where calls run | Server only (route handlers or server actions) | The API key must never reach the browser |
| Streaming | On by default for chat-style output | Users see progress instead of a frozen screen |
| Prompts | Versioned files in the repo (for example `prompts/`) | Reviewable in pull requests; easy to roll back |
| Evals | A small `evals/` folder: 10 to 30 real example inputs and what a good answer must contain | Lets you change a prompt or model without guessing |
| Retrieval (only if needed) | pgvector in the same Supabase Postgres | No extra vector database to run or pay for |
| Abuse and spend control | Per-user rate limit, max input length, and a monthly spend limit set at the provider | One leaked key or looping script can run up a large bill |

**Typical cost:** model usage is pay-per-token and is usually the biggest cost. Estimate cost per request (input tokens times the
input price plus output tokens times the output price) and multiply by expected requests per user per day. Write that sum in the
architecture doc. Use a smaller, cheaper model by default and a larger one only where evals show it is needed.

**Do not:**
- Fine-tune a model before trying better prompts, examples and retrieval. Fine-tuning is rarely the first fix.
- Reach for an agent framework before plain function calls stop being enough.
- Store user conversations longer than you need to, or send personal data to the model without saying so in the privacy notice.

| Alternative | Pick it when |
|---|---|
| FastAPI + the provider's Python SDK | You know Python, or the app is an API other apps call. |
| A notebook (section 8) | You are still testing whether the model can do the task at all. Prove it there first. |

## 7. Browser extension

**Default: WXT + TypeScript (Manifest V3)**

| Layer | Choice | Why |
|---|---|---|
| Framework | WXT | Handles Manifest V3, hot reload and builds for Chrome, Firefox and Edge from one codebase |
| UI | React or plain TypeScript | Plain TypeScript for small popups; React if the UI is substantial |
| Storage | `browser.storage` / `chrome.storage` | Built in; sync storage follows the user across devices |
| Tests | Vitest | Same as the web stack |

**Typical cost:** the Chrome Web Store charges a one-time developer registration fee; Firefox Add-ons is free. Store review can
take days.

**Rules of thumb:** request the fewest permissions possible (broad permissions slow down review and scare users), never inject
remote code, and keep any API keys on your own server, not in the extension.

| Alternative | Pick it when |
|---|---|
| Plain Manifest V3, no framework | Tiny extension (one content script, one popup). Fewer tools to learn. |

## 8. Data or ML notebook

**Default: Python + uv + Jupyter (or marimo) + pandas + scikit-learn**

| Layer | Choice | Why |
|---|---|---|
| Environment | uv | Fast, reproducible installs with a lockfile |
| Notebook | JupyterLab, or marimo | Jupyter is the standard; marimo notebooks are plain Python files that diff cleanly in Git |
| Data frames | pandas (or Polars for large data) | pandas has the most tutorials; Polars is faster on big files |
| Local SQL | DuckDB | Query CSV and Parquet files with SQL, no server |
| ML | scikit-learn | Classic models with a consistent API; start here before deep learning |
| Charts | matplotlib or Altair | Well documented |
| Free GPU | Google Colab | A free tier with limited GPU time, enough for coursework |

**Typical cost:** free locally. Cloud GPUs are where costs appear; set a budget alert first.

**Rules of thumb:** keep raw data out of Git (add a `data/` folder to `.gitignore` and document where the data comes from),
fix random seeds, and move reusable code from notebooks into `.py` files with tests.

**Do not use this when:** other people need to use the result as a product. Then it becomes an API (section 3) or a web app with
the model behind it.

## 9. Game

**Default: Godot (desktop and mobile) or Phaser (browser 2D)**

| Option | Pick it when | Cost |
|---|---|---|
| Godot (GDScript or C#) | 2D or 3D games for desktop and mobile. Lightweight editor, great for learning. | Free and open source (MIT licence) |
| Phaser (TypeScript) | 2D games that run in the browser and share like a link. | Free and open source |
| Unity (C#) | You want console targets, a huge asset store, or industry job experience. | Free tier with conditions; check the current licence terms |

**Rules of thumb:** build the smallest playable loop first (the walking skeleton of a game), use version control from day one
(set Git LFS up for large assets), and test on the slowest device you plan to support.

**Do not:** build your own engine for a first game.
