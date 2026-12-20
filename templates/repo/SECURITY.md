# Security policy

Thanks for helping keep {{project_name}} and its users safe.

## Reporting a vulnerability

**Please do not open a public issue for security problems.** Public issues are visible to everyone, including people who might abuse the bug before it is fixed.

Report it privately instead:

1. Go to the **Security** tab of this repository.
2. Click **Report a vulnerability**.
3. Describe what you found (see below).

<!-- For the maintainer: private vulnerability reporting must be switched on once, in Settings > Code security (or "Advanced Security") > Private vulnerability reporting. If you prefer email, replace the steps above with a dedicated address, for example security@your-domain. Delete this comment. -->

If you cannot use GitHub, contact {{maintainer_contact}}.

### What to include

- What the problem is and what an attacker could do with it.
- Steps to reproduce, or a proof of concept.
- The affected URL, endpoint, file or version.
- Your name or handle if you would like to be credited.

## What happens next

| When | What we do |
|---|---|
| Within {{3}} days | Confirm we received your report |
| Within {{10}} days | Tell you whether we can reproduce it and how serious we think it is |
| When fixed | Release the fix, then credit you (if you want) in the release notes |

We will keep you updated and will not take legal action against good-faith research that follows this policy.

## Please do not

- Access, change or delete other users' data. Use your own test accounts.
- Run automated scans that put heavy load on the service, or attempt denial of service.
- Use social engineering or physical attacks against the maintainers or users.

## Supported versions

{{project_name}} is deployed continuously from the `main` branch. Only the latest deployed version receives security fixes.

## How we keep things safe

- Secrets live in environment variables and the host's secret store, never in the code.
- Every pull request is checked by CI, including a [vibepatrol](https://github.com/abdullahafaq/vibepatrol) scan for leaked keys and unsafe configuration.
- Dependencies are kept up to date automatically.
- Our threat model lives in [`docs/security/THREAT-MODEL.md`](docs/security/THREAT-MODEL.md).
