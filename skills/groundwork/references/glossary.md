# Glossary

Plain-English definitions of the terms groundwork uses. Each entry says what the thing is and why it matters to you.
Skills link here instead of explaining long terms in the chat.

| Term | What it means | Why it matters |
|---|---|---|
| **Acceptance criteria** | Short, testable statements that say when a story or task is finished. Often written "Given ..., when ..., then ...". | Without them, "done" is a feeling. With them, you (or an AI agent) can check. |
| **ADR** (Architecture Decision Record) | A one-page note recording one important technical decision: the situation, the choice and its consequences. | Stops the same decision being argued again, and explains to future you why things are the way they are. |
| **API** (Application Programming Interface) | A defined way for one program to ask another to do something, such as "create a booking". | Your frontend, mobile app and other services all talk to your backend through it. |
| **Architecture** | The big pieces of a system, what each does, and how they talk to each other. | Getting the big pieces right early is cheap; changing them later is expensive. |
| **Authentication** (authn) | Checking *who* someone is, for example by signing in. | The first gate. Use a managed provider rather than building your own. |
| **Authorisation** (authz) | Checking *what* a signed-in person is allowed to do, such as only editing their own bookings. | Most real-world data leaks are authorisation bugs, not hacked passwords. |
| **Backup** | A copy of your data stored separately, so you can restore it after a mistake or outage. | A backup you have never restored is a hope, not a backup. Test the restore. |
| **Branch** | A separate line of work in Git, so you can change things without touching the main version. | Lets you try something, get it reviewed and merge it only when it works. |
| **CI** (Continuous Integration) | A service that automatically installs, lints, tests and builds your code on every push. | Catches broken code before it reaches users, even when you forget to run the tests. |
| **CD** (Continuous Delivery or Deployment) | Automatically deploying code once it passes CI. | Small, frequent, automatic releases are safer than big manual ones. |
| **CLI** (Command-Line Interface) | A program you use by typing commands in a terminal. | Many developer tools are CLIs; some projects are CLIs. |
| **Dependency** | Someone else's code your project uses, such as a library from npm or PyPI. | Saves time, but each one is code you trust. Keep them few and up to date. |
| **Deploy** | Putting a version of your app on a server where users can reach it. | |
| **Design doc** | A document describing how a product will work: flows, screens, data and actions. | Finds problems while they are still cheap to fix. |
| **Edge case** | An unusual but possible situation, like two people booking the same room at the same second. | Edge cases cause most bugs users actually notice. |
| **Empty state** | What a screen shows when there is no data yet, such as a new user's first visit. | The first thing every new user sees. Beginners often forget to design it. |
| **Environment** | A separate copy of your app and its settings: local (your laptop), preview (per pull request), production (real users). | Lets you test changes without risking real users' data. |
| **Environment variable** (env var) | A setting stored outside your code, such as an API key, read by the app at runtime. | Keeps secrets out of your code and out of GitHub. |
| **Eval** | A repeatable test for an AI feature: real example inputs and what a good answer must contain. | The only honest way to know whether a prompt or model change made things better or worse. |
| **Framework** | A ready-made structure for building a type of app, such as Next.js or Django. | Gives you routing, conventions and a community, so you build features instead of plumbing. |
| **Free tier** | A provider's no-cost plan with usage limits. | Great for starting, but read the limits: some pause idle projects or forbid commercial use. |
| **Git** | The tool that tracks every change to your code and lets you go back in time. | Your safety net. Commit early and often. |
| **Hosting** | The service that runs your app on the internet, such as Vercel or Render. | |
| **Jobs to be done** | The goal a user "hires" your product to achieve, in their words. | Keeps the focus on the user's outcome, not your feature list. |
| **Lint / linter** | A tool that checks code for likely mistakes and style problems without running it. | Catches whole classes of bugs for free, and keeps code consistent. |
| **Lockfile** | A file (like `package-lock.json` or `uv.lock`) that records the exact version of every dependency. | Everyone, including CI, installs exactly the same code. Always commit it. |
| **Managed service** | A service someone else runs and maintains for you, like a hosted database. | You get backups, security patches and scaling without being a sysadmin. |
| **Migration** | A versioned script that changes your database structure, such as adding a column. | Makes database changes repeatable and reviewable instead of manual clicks in a dashboard. |
| **Milestone** | A group of tasks that together reach a meaningful goal, such as "MVP live". | Turns a big project into checkpoints you can actually finish. |
| **MoSCoW** | A way to prioritise: Must have, Should have, Could have, Won't have (this time). | Forces honest cuts so v1 is small enough to ship. |
| **MVP** (Minimum Viable Product) | The smallest version that solves the core problem well enough for real people to use. | Ships sooner, so you learn from real users instead of guessing. |
| **Non-goal** | Something you have explicitly decided *not* to do in this version. | Gives everyone, including AI agents, permission to say "not yet". |
| **ORM** (Object-Relational Mapper) | A library that lets you work with database rows as objects in your code. | Less raw SQL to write, but learn the SQL it generates. |
| **Persona** | A short description of a believable typical user, with a goal and a frustration. | Helps you make decisions for a real person rather than "users". |
| **PII** (Personally Identifiable Information) | Data that can identify a person: name, email, phone number, student ID, location. | Laws such as GDPR apply to it. Collect less, protect it, and keep it out of logs. |
| **PRD** (Product Requirements Document) | The document that says what you are building, for whom, why, and what is out of scope. | The anchor every other document and every AI session refers back to. |
| **Preview deploy** | A temporary copy of your app built from a pull request, with its own URL. | Lets you click through a change before it goes live. |
| **Production** (prod) | The live environment real users use. | Treat it with care: no manual changes, no experiments. |
| **Prompt shape** | The four parts of a good task prompt: Goal, Context, Constraints, Done when. | Every roadmap task is written this way, so an agent has nothing to guess. |
| **Pull request** (PR) | A request to merge a branch into the main code, where changes are reviewed and CI runs. | The checkpoint where mistakes get caught. |
| **Rate limiting** | Capping how many requests one user or IP can make in a period of time. | Protects you from abuse and from surprise bills on paid APIs. |
| **README** | The front page of a repository: what it is and how to run it. | The first thing anyone (including future you) reads. |
| **Repository** (repo) | A project folder tracked by Git, usually hosted on GitHub. | |
| **RLS** (Row-Level Security) | Database rules that decide which rows each user may read or change, enforced by the database itself. | A safety net: even if your app code has a bug, the database refuses to leak other people's data. |
| **Rollback** | Going back to the previous working version after a bad release. | Know how to do it before you need it. |
| **Runbook** | Step-by-step instructions for handling a specific problem, such as "the site is down". | At 2am you will not think clearly. The runbook thinks for you. |
| **Scaffold** | The starting files and folders of a project: config, tooling, an empty app that runs. | A good scaffold means every future change starts from a healthy base. |
| **Schema** | The structure of data: which fields exist and what type each one is. | Databases, APIs and forms all have one. |
| **Schema validation** | Checking that incoming data matches the expected schema before using it, with a library like Zod or Pydantic. | Blocks a large class of bugs and attacks at the door. |
| **Secret** | Any value that grants access: API keys, passwords, tokens, database URLs. | If one leaks, someone else can use your account and your money. Never commit them. |
| **Server action** | In frameworks like Next.js, a server function you call directly from a form or button. | Convenient, but it is still a public endpoint: check auth and validate input every time. |
| **SLO** (Service Level Objective) | A target for reliability, such as "99.5% of requests succeed each month". | Turns "it should be reliable" into a number you can watch. |
| **Spend cap** | A hard limit or alert on how much a provider can charge you. | The difference between a bad day and a bill you cannot pay. |
| **SQL injection** | An attack where user input is treated as part of a database query. | Prevent it by never building queries from strings; use parameters or an ORM. |
| **Staging** | A production-like environment for final testing before release. | Small projects often use preview deploys instead. |
| **Stack** | The set of technologies a project uses: language, framework, database, hosting. | |
| **STRIDE** | A checklist of threat types: Spoofing, Tampering, Repudiation, Information disclosure, Denial of service, Elevation of privilege. | A simple prompt to think like an attacker, one category at a time. |
| **Tech debt** | Shortcuts in code that make future changes slower. | Some is fine. Unrecorded tech debt is how projects grind to a halt. |
| **Test** (unit, integration, end-to-end) | Code that checks your code. Unit tests check one function; integration tests check pieces together; end-to-end tests click through the real app. | Lets you change things without fear. |
| **Threat model** | A structured look at what you are protecting, from whom, and how it could go wrong. | Finds the security holes on paper, before an attacker finds them in production. |
| **Trust boundary** | A line where data passes between parts you control and parts you do not, such as browser to server. | Everything crossing it must be checked. Never trust the client. |
| **TypeScript** | JavaScript with types, checked before the code runs. | Catches many mistakes, especially those AI assistants make, before users do. |
| **User story** | A short requirement from the user's point of view: "As a ..., I want ..., so that ...". | Keeps features tied to real needs. |
| **Walking skeleton** | The thinnest possible version of the whole system, deployed end to end: one page, one database call, CI green, live URL. | Proves every piece connects before you invest in features. It is milestone M0. |
| **Webhook** | A URL on your server that another service calls when something happens, such as "payment succeeded". | Must be verified, because anyone can send requests to a URL. |
| **XSS** (Cross-Site Scripting) | An attack where user input is shown on a page as code that runs in other people's browsers. | Modern frameworks escape output by default; do not bypass that. |
