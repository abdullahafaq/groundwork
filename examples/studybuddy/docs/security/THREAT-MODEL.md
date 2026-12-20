# Threat model: StudyBuddy

Status: Approved · Updated: 2026-12-20 · Based on: PRD, design, architecture

## 1. Summary
What matters most: students' booking history and course choices, the Supabase service role key, and the sign-in email allowance. Top risks: a student calling the Supabase API directly to read or change someone else's data (THR-01, THR-02, THR-03), a leaked service role key (THR-05), and slot hoarding (THR-07). The three mitigations that matter most: Row Level Security with column grants on every table, booking rules enforced in the database, and the service role key confined to one server file.

## 2. Assets and actors
| Asset | Where it lives | Sensitivity |
|---|---|---|
| Bookings, enrolments, display names | Postgres | Medium (personal data of UK students) |
| Student emails | Supabase Auth | Medium |
| Service role key and other secrets | Vercel and GitHub settings | High |
| Pod availability | Postgres | Medium |
| Email allowance | Resend | Low |

Actors: anonymous visitor, signed-in student, another signed-in student (the commonest attacker), the pilot admin (set by hand in the database), Supabase, Vercel, Resend, bots.

## 3. Trust boundaries
```mermaid
flowchart LR
  subgraph Untrusted["Untrusted: the internet"]
    U["Student's browser"]
    B["Bots and attackers"]
  end
  subgraph Ours["Trusted: our server side"]
    S["Server actions and route handlers"]
    D[("Supabase Postgres and Auth")]
  end
  X["Resend"]
  U -- "HTTPS, session cookie" --> S
  B -. "same requests, and direct calls to the Supabase API" .-> D
  S -- "student's token, RLS applies" --> D
  D -- "SMTP" --> X
```
The browser is untrusted, and so is anyone calling the Supabase API directly with the public key. Everything crossing a boundary is checked by access rules in the database and Zod in the server actions.

## 4. Threats
| ID | STRIDE | Threat | L | I | Risk | Mitigation | Baseline | Status |
|---|---|---|---|---|---|---|---|---|
| THR-01 | T | A student calls the Supabase API directly to cancel or edit someone else's booking | H | H | High | RLS: only the host may update, only `status`, only from confirmed to cancelled, only before the start. Column grants block every other column. pgTAP tests prove it | SB-10, SB-13 | Planned |
| THR-02 | I | A student reads private bookings, or lists who is on a course, by querying tables directly | H | M | High | Enrolments: own rows only. Bookings: own, joined, or open on a course you are enrolled on. The grid uses a function that returns times only, no ids | SB-10, SB-29 | Planned |
| THR-03 | E | A student inserts a booking or membership with another student's `user_id` | M | H | High | `user_id` defaults to `auth.uid()`, has no insert grant, and every insert policy also checks it | SB-13 | Planned |
| THR-04 | T | A student skips the UI rules by calling the API: 6-hour bookings, 30 days ahead, at 03:00 | H | M | High | Check constraints and a trigger enforce length, window, opening hours, active pod and quota on every insert | SB-14 | Planned |
| THR-05 | I | The service role key leaks (committed, pasted behind `NEXT_PUBLIC_`, or imported into browser code) | M | H | High | Read only in `src/server/supabase/admin.ts`, which imports `server-only`; vibepatrol VP001, VP002 and VP006 in CI; GitHub push protection; rotation runbook | SB-01, SB-02, SB-05, SB-11, SB-28 | Planned |
| THR-06 | S | Someone without a student email signs up to browse sessions and names | M | M | Medium | A trigger on `auth.users` refuses any email outside `@student.example.ac.uk`; magic links prove inbox control | SB-07, SB-09 | Planned |
| THR-07 | D | A few students hoard the best evening slots | H | M | High | Max 2 upcoming bookings, 2 hours each, 7 days ahead, enforced in the database under a per-student lock; auto-release in M2 | SB-14 | Planned |
| THR-08 | D | Someone floods the sign-in form, spamming a student's inbox or using up the daily email allowance | M | M | Medium | Only student-domain addresses get email; Supabase Auth email limits; Resend's daily cap bounds the damage to "no new sign-ins until tomorrow" | SB-09, SB-21 | Planned |
| THR-09 | T | A display name or note contains a script (cross-site scripting) | M | M | Medium | React renders text only, no `dangerouslySetInnerHTML` (VP010); length limits in Zod and the database | SB-14, SB-16 | Planned |
| THR-10 | I | Emails, names or notes end up in logs or error reports | M | M | Medium | Log user ids and error codes only; Sentry without default personal data | SB-30 | Planned |

## 5. Authentication
Provider: Supabase Auth. Sign-in: magic link to a university email, no passwords. Sessions: HTTP-only, Secure, SameSite=Lax cookies; sign out ends the session on the server. Verification: the link proves inbox control. Account deletion: Settings, type DELETE, which removes the profile, enrolments, bookings and memberships.

## 6. Authorisation
| Entity | Read | Create | Update | Delete | Enforced by |
|---|---|---|---|---|---|
| profiles | Yourself and students who share a course | Nobody (a trigger creates it) | Yourself: name and onboarding only | Nobody (account deletion cascades) | RLS, column grants |
| rooms, courses | Any signed-in student | Nobody (migrations) | Nobody | Nobody | RLS, grants |
| enrolments | Your own | Yourself, up to 8 | Nobody | Your own | RLS, trigger |
| bookings | Your own, joined, or open on your courses | Yourself, within the booking rules | The host: status to cancelled, before the start | Nobody | RLS, column grants, trigger, exclusion constraint |
| booking_members | Yourself and members of your sessions | Yourself, for open sessions on your courses with seats left | Nobody | Yourself | RLS, trigger |

Roles: student, and the pilot admin who is set by hand in the database, never from the app. The two most important tables, as the first access-rules migration writes them:

```sql
revoke all on all tables in schema public from anon, authenticated;
grant select on public.bookings to authenticated;
grant insert (room_id, course_id, starts_at, ends_at, is_open, note) on public.bookings to authenticated;
grant update (status) on public.bookings to authenticated;

alter table public.bookings enable row level security;
create policy "bookings: read own, joined or open on my courses"
  on public.bookings for select to authenticated
  using ( user_id = (select auth.uid()) or private.is_session_member(id)
          or (is_open and private.is_enrolled(course_id)) );
create policy "bookings: host cancels before the start"
  on public.bookings for update to authenticated
  using ( user_id = (select auth.uid()) and starts_at > now() )
  with check ( user_id = (select auth.uid()) and status = 'cancelled' );

alter table public.enrolments enable row level security;
create policy "enrolments: read and add your own"
  on public.enrolments for all to authenticated
  using ( user_id = (select auth.uid()) )
  with check ( user_id = (select auth.uid()) );
```

The `private.*` helpers are `security definer` functions in a schema the API does not expose, with an empty `search_path`. Every table gets RLS in the same migration that creates it.

## 7. Secrets
| Secret | Used by | Public? | If it leaks |
|---|---|---|---|
| `NEXT_PUBLIC_SUPABASE_URL`, `NEXT_PUBLIC_SUPABASE_ANON_KEY` | Every Supabase client | Yes, by design; safe only because of RLS | Nothing to rotate |
| `SUPABASE_SERVICE_ROLE_KEY` | `src/server/supabase/admin.ts` only | No | Rotate in Supabase, update Vercel, redeploy |
| `SENTRY_AUTH_TOKEN` | Source map upload at build | No | Revoke in Sentry |
| Resend SMTP key | Supabase Auth | No | Revoke in Resend, paste a new key into both Supabase projects |
| `SUPABASE_ACCESS_TOKEN`, database passwords, `VERCEL_TOKEN` | GitHub Actions | No | Revoke, reset, update GitHub secrets |

Secrets are read on the server from environment variables. `.env.example` lists names only. Nothing secret goes behind `NEXT_PUBLIC_` (VP002 blocks it in CI).

## 8. Input, privacy and abuse
- **Validation:** Zod on the server for every action. Notes are 140 characters of plain text, display names 2 to 40.
- **Personal data:** email (sign-in, in Supabase Auth), display name, course choices, bookings and notes. Visible only as described above, kept until the student deletes the account, bookings older than 12 months proposed for deletion. UK GDPR applies; this lists the data and its deletion, it is not legal advice.
- **Abuse:** fake course enrolment is possible because courses are self-declared, so session notes are visible to the course only and reporting arrives in M2. One person booking every evening is stopped by the booking limits.

## 9. Limits and spend caps
| Feature | Limit | Why this number |
|---|---|---|
| Sign-in link | Supabase Auth email limits and Resend's daily cap | A student needs a link a few times a month; the caps bound a flood |
| createBooking | 2 upcoming, 30 to 120 minutes, 7 days ahead | Six pods shared by about 100 pilot students |
| joinCourse | 8 per student | A full-time student takes 4 to 6 modules |

Only email costs anything per call. The monthly spend limit is 30 pounds. Provider caps are in the infra plan.

## 10. Baseline status
- Done: none yet.
- N/A, with reason: SB-12 (no Firebase), SB-17 (no file uploads), SB-22 to SB-24 (no AI features).
- Everything else is Planned. Items tagged M0 are tasks in milestone M0; the rest land by the end of M1.

Once there is code, run `npx vibepatrol@0.2.3`. CI runs it on every pull request. A clean scan does not mean the app is secure.

## 11. Assumptions to check
- [ ] Self-declared course enrolment is acceptable for the pilot.
- [ ] Bookings older than 12 months can be deleted.

## 12. Open questions
| Question | Owner | Decide by |
|---|---|---|
| Who reviews reports during the pilot? | Project owner with the library contact | End of M1 |
