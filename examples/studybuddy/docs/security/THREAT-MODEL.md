# Threat model: StudyBuddy

> **Status:** Approved · **Last updated:** 2026-12-20 · **Phase:** 4 of 7 (Security)
> **Reads from:** [PRD](../product/PRD.md) · [Design](../design/DESIGN.md) · [Architecture](../architecture/ARCHITECTURE.md)

## 1. Summary

StudyBuddy holds a small amount of personal data (university emails, display names, course choices and where students will be
and when), and one shared resource that people will compete for (six pods). The biggest risks are not clever hacks. They are:
a student reading or changing data that is not theirs by calling the Supabase API directly, one person hoarding the pods, the
service role key leaking, and someone outside the university getting in. The plan: Row Level Security and column grants on every
table, booking rules enforced inside Postgres, a sign-up rule that only admits student emails, one tightly fenced use of the
service role key, and vibepatrol in CI to catch the common mistakes on every pull request.

A threat model is a structured list of "what could go wrong, how likely is it, and what stops it". This one uses STRIDE, a
checklist of six kinds of threat: **S**poofing (pretending to be someone), **T**ampering (changing data you should not),
**R**epudiation (denying you did something), **I**nformation disclosure (seeing data you should not), **D**enial of service
(stopping others using it) and **E**levation of privilege (getting powers you should not have).

> **Why pros do this:** most security incidents in small apps are not clever hacks. They are a leaked key, a table anyone can
> read, or an endpoint anyone can call for free. Thinking for an hour before writing code prevents most of them, and is far
> cheaper than fixing them after launch.

## 2. What we are protecting (assets)

| Asset | Where it lives | Why it matters | Sensitivity |
|---|---|---|---|
| Student email addresses | Supabase Auth (`auth.users`) | Often contain a student number; could be used for spam or phishing | High |
| Bookings (who will be in which pod, when) | `public.bookings` | Tells someone where a named student will be at a given time | High |
| Course enrolments | `public.enrolments` | Shows what a student studies; low harm alone, but adds to a profile of them | Medium |
| Display names and session notes | `public.profiles`, `public.bookings.note` | Visible to course mates by design; abuse risk (harassment, spam) | Medium |
| Pod availability | `public.bookings`, `public.rooms` | Fair access is the whole product; hoarding ruins it | Medium |
| Supabase service role key | Vercel environment variables (server only) | Bypasses every RLS rule: full read and write of all data | Critical |
| Database and Vercel deploy credentials | GitHub Actions secrets | Can change the schema or deploy any code to production | Critical |
| Accounts that control production | GitHub, Vercel, Supabase, Resend, domain registrar, owner's email | Whoever controls these controls everything above | Critical |

## 3. Who is involved (actors)

| Actor | Trusted? | What they can reach |
|---|---|---|
| Anonymous visitor | No | Landing page, sign-in form, `/api/health`. Nothing in the database: the `anon` role has no table access. |
| Signed-in student | Partly: only for their own data | Their own profile, enrolments and bookings; open sessions for courses they claim; busy times (without names) for all pods. |
| Course mate of a student | Partly | That student's display name, and their open sessions on shared courses. Never their email or private bookings. |
| Curious or malicious student | No | Same access as any student, but uses the public Supabase URL and key to call the API directly, skipping the UI. Assume this person exists. |
| Project owner (developer) | Yes | Supabase dashboard, Vercel, GitHub. Must use 2FA everywhere. |
| AI coding assistant | Partly | The repository and the developer's terminal. Follows `AGENTS.md`; never given production secrets. |
| Supabase, Vercel, Resend, Sentry | Yes (providers) | Their part of the data, under their own security programmes. |

## 4. Trust boundaries

A trust boundary is a line where data moves from something we do not control to something we do. Every arrow that crosses one
needs a check.

```mermaid
flowchart LR
    subgraph Internet["Untrusted: the internet"]
        B["Browser: any student, or anyone"]
        E["Student's inbox"]
    end
    subgraph App["Our code on Vercel"]
        S["Server components and server actions"]
        ADM["admin.ts: service role, delete account only"]
    end
    subgraph Supa["Supabase"]
        A["Auth"]
        D[("Postgres with RLS")]
    end
    B -->|"cookies and form data"| S
    B -->|"direct API calls with the public key"| D
    S -->|"student's JWT, RLS applies"| D
    S --> ADM
    ADM -->|"delete auth user"| A
    A -->|"sign-in link"| E
    E -->|"link with one-time token"| S
```

| Boundary | What crosses it | Check at the boundary |
|---|---|---|
| Browser to our server | Cookies, form posts to server actions, URL parameters | Session read from HTTP-only cookie; Zod validation of every input; Next.js rejects server action posts from other origins |
| Browser to Supabase directly | REST calls using the public URL and publishable (anon) key, with or without a stolen-looking JWT | RLS on every table, column grants, rule triggers, `anon` has no table access |
| Our server to Postgres | Queries made as the signed-in student | Same RLS as above; the server is not trusted more than the browser for data access |
| Our server to Supabase Auth admin API | Delete user, using the service role key | Only `deleteAccount` can reach it, and only for the signed-in student's own id |
| Inbox to our server | Sign-in link with a one-time token hash | Supabase verifies the token; links expire and work once |
| GitHub Actions to production | Migrations and deploys | Secrets scoped to a `production` environment; only runs from `main` |

## 5. Threats (STRIDE-lite)

L = likelihood, I = impact (Low, Medium, High). Risk combines them. Baseline ids refer to section 14.

| ID | STRIDE | Threat | Asset | L | I | Risk | Mitigation | Baseline | Status |
|---|---|---|---|---|---|---|---|---|---|
| THR-01 | S | Someone without a student email signs up to browse open sessions and student names. | Display names, bookings | M | M | Medium | A trigger on `auth.users` refuses any email not ending `@student.example.ac.uk` (code `AU001`). Magic links prove the person controls the inbox. | SB-07, SB-09 | Planned |
| THR-02 | S | A student stays signed in on a shared library computer and the next person uses their account. | Bookings, profile | M | M | Medium | HTTP-only, Secure, SameSite=Lax cookies; a visible **Sign out** on every page; sign out ends the session on the server. | SB-08 | Planned |
| THR-03 | T | A student calls the Supabase API directly to cancel or edit someone else's booking. | Bookings | H | H | High | RLS: only the host can update, only `status`, only from `confirmed` to `cancelled`, only before the start. Column grants block every other column. pgTAP tests prove it. | SB-10, SB-13 | Planned |
| THR-04 | T | A student skips the UI rules by calling the API directly: 6-hour bookings, 30 days ahead, at 03:00. | Pod availability | H | M | High | Check constraints (length, 30-minute slots) and the `enforce_booking_rules` trigger (window, opening hours, active pod, quota) run on every insert, whatever sends it. | SB-14 | Planned |
| THR-05 | E | A student inserts a booking, enrolment or membership with another student's `user_id`. | Bookings, enrolments | M | H | High | `user_id` defaults to `auth.uid()`, students have no insert grant on that column, and every insert policy also checks `user_id = auth.uid()`. | SB-13 | Planned |
| THR-06 | R | A host says "I never cancelled that" or "I booked it first". | Bookings | L | L | Low | Bookings are never deleted by students, only marked cancelled; `created_at` is set by the database. Supabase Auth keeps sign-in logs. `cancelled_at` arrives with reporting in M2. | SB-30 | Accepted for v1 |
| THR-07 | I | A student reads private bookings, or lists who is enrolled on a course, by querying tables directly. | Bookings, enrolments | H | M | High | Enrolments: own rows only. Bookings: own, joined, or open on a course you are enrolled on. Pod grid uses `room_busy_slots`, which returns times only, no ids. | SB-10, SB-29 | Planned |
| THR-08 | I | The service role key leaks (committed, pasted into a `NEXT_PUBLIC_` variable, or imported into browser code). | All data | M | H | High | Read only in `src/server/supabase/admin.ts`, which imports `server-only`; vibepatrol `VP001`, `VP002`, `VP006` in CI; GitHub push protection; rotation runbook in INFRA.md. | SB-01, SB-02, SB-05, SB-11, SB-28 | Planned |
| THR-09 | I | Emails, names or notes end up in logs or error reports, which more people and services can read. | Emails, notes | M | M | Medium | Log user ids, never emails or notes. Sentry set up without default personal data. Server action errors log the error code, not the input. | SB-30 | Planned |
| THR-10 | D | One student (or a few) hoard the best evening slots. | Pod availability | H | M | High | Max 2 upcoming bookings, max 2 hours each, max 7 days ahead, enforced in the database with a per-student lock. Check-in and auto-release for no-shows in M2 (US-09). | SB-14 | Planned |
| THR-11 | D | Someone floods the sign-in form: spamming a student's inbox or using up our daily email allowance so nobody can sign in. | Sign-in | M | M | Medium | Only student-domain addresses get emails; Supabase Auth email rate limits; Resend's daily cap bounds the damage to "no new sign-ins until tomorrow". Add a Vercel firewall rate-limit rule if it happens. | SB-09, SB-21 | Planned |
| THR-12 | E | A `security definer` helper is abused: called from the API, or tricked through `search_path` into reading a look-alike table. | All data | L | H | Medium | Helpers live in the `private` schema, which the API does not expose; every function sets `search_path = ''` and uses schema-qualified names; `anon` cannot execute public functions. | SB-10 | Planned |
| THR-13 | T | A display name or session note contains a script (cross-site scripting). | Other students' sessions | M | M | Medium | React renders them as text; no `dangerouslySetInnerHTML` anywhere (vibepatrol `VP010`); length limits in Zod and in the database. | SB-14, SB-16 | Planned |
| THR-14 | T | Another website tricks a signed-in student's browser into posting to a server action (CSRF). | Bookings | L | M | Low | Next.js only accepts server action posts whose `Origin` matches the host; cookies are SameSite=Lax. | SB-08 | Planned |

## 6. Authentication plan

- **Provider:** Supabase Auth.
- **Sign-in methods:** magic link to a `@student.example.ac.uk` address. No passwords, no social logins.
- **Who may sign up:** enforced in the database (section 7.4), not only in the form, because Supabase Auth can be called directly
  with the public key. The form also checks the domain first, to give a friendly message without sending anything.
- **Link handling:** the email template links to `{{ .RedirectTo }}?token_hash={{ .TokenHash }}&type=email`, where the redirect
  is `<app URL>/auth/confirm`. That route calls `supabase.auth.verifyOtp({ type: "email", token_hash })`. Token hash links work
  across devices, expire, and work once. The redirect URL must be on the project's Redirect URLs allow list.
- **Sessions:** stored in HTTP-only, Secure, SameSite=Lax cookies by `@supabase/ssr`; refreshed by `src/proxy.ts`. Server code
  always calls `supabase.auth.getUser()` (which checks the token with Supabase) before trusting who the user is.
- **Email verification:** built in: you cannot sign in without opening the email.
- **Rate limits on auth:** Supabase Auth's built-in email rate limits (Dashboard, Authentication, Rate Limits), left at their
  defaults and reviewed in M0.7; Resend's daily sending cap as a backstop.
- **Account deletion:** `deleteAccount` (AC-14) checks the typed confirmation, gets the student's id from their own session, then
  calls `auth.admin.deleteUser(id)` with the service role client. Foreign keys with `on delete cascade` remove the profile,
  enrolments, bookings and memberships.

## 7. Authorisation rules (who can do what)

| Entity | Read | Create | Update | Delete | Enforced by |
|---|---|---|---|---|---|
| profiles | Yourself, and students who share a course with you | Nobody (a trigger creates it at sign-up) | Yourself: `display_name`, `onboarded_at` only | Nobody (account deletion cascades) | RLS, column grants |
| rooms | Any signed-in student, active pods only | Nobody (migrations and seed) | Nobody | Nobody | RLS, grants |
| courses | Any signed-in student | Nobody | Nobody | Nobody | RLS, grants |
| enrolments | Your own only | Yourself, up to 8 | Nobody | Your own | RLS, column grants, trigger |
| bookings | Your own; ones you joined; open ones on courses you are enrolled on | Yourself, within the booking rules | The host: `status` to `cancelled`, before the start | Nobody | RLS, column grants, trigger, exclusion constraint |
| booking_members | Yourself; members of sessions you are in or host | Yourself, for open sessions on your courses with seats left | Nobody | Yourself | RLS, column grants, trigger |
| Busy times (`room_busy_slots`) | Any signed-in student; times only, no ids | n/a | n/a | n/a | `security definer` function, execute granted to `authenticated` only |
| Open sessions (`open_sessions`) | Students enrolled on that course | n/a | n/a | n/a | `security definer` function with an enrolment check |

The SQL below is the second migration, `supabase/migrations/<timestamp>_access_rules.sql` (task M0.4). It runs after the schema
in the [design](../design/DESIGN.md#schema-sketch-becomes-the-first-migration).

### 7.1 Start from nothing, then grant exactly what is needed

Supabase grants broad table privileges to its API roles by default and relies on RLS to narrow them. We go further: take
everything away, then grant only the operations and columns each table needs. A column that is not granted cannot be written
through the API, whatever the policies say.

```sql
revoke all on all tables in schema public from anon, authenticated;

grant select on public.profiles, public.rooms, public.courses,
                public.enrolments, public.bookings, public.booking_members
  to authenticated;

grant update (display_name, onboarded_at) on public.profiles to authenticated;

grant insert (course_id) on public.enrolments to authenticated;
grant delete on public.enrolments to authenticated;

grant insert (room_id, course_id, starts_at, ends_at, is_open, note) on public.bookings to authenticated;
grant update (status) on public.bookings to authenticated;

grant insert (booking_id) on public.booking_members to authenticated;
grant delete on public.booking_members to authenticated;
```

### 7.2 Helper functions

Policies sometimes need to look at another table ("is this student enrolled on that course?"). Doing that inside a policy can
loop back into the same policy. These helpers run with the owner's rights (`security definer`), live in a schema the API does
not expose, and use an empty `search_path` so every name must be fully qualified.

```sql
create schema if not exists private;
grant usage on schema private to authenticated;

create function private.is_enrolled(p_course_id uuid)
returns boolean
language sql stable security definer set search_path = ''
as $$
  select exists (
    select 1 from public.enrolments
    where course_id = p_course_id
      and user_id = (select auth.uid())
  );
$$;

create function private.shares_course_with(p_user_id uuid)
returns boolean
language sql stable security definer set search_path = ''
as $$
  select exists (
    select 1
    from public.enrolments mine
    join public.enrolments theirs on theirs.course_id = mine.course_id
    where mine.user_id = (select auth.uid())
      and theirs.user_id = p_user_id
  );
$$;

create function private.is_session_member(p_booking_id uuid)
returns boolean
language sql stable security definer set search_path = ''
as $$
  select exists (
    select 1 from public.booking_members
    where booking_id = p_booking_id
      and user_id = (select auth.uid())
  );
$$;

create function private.hosts_booking(p_booking_id uuid)
returns boolean
language sql stable security definer set search_path = ''
as $$
  select exists (
    select 1 from public.bookings
    where id = p_booking_id
      and user_id = (select auth.uid())
  );
$$;

revoke execute on all functions in schema private from public;
grant execute on function
  private.is_enrolled(uuid),
  private.shares_course_with(uuid),
  private.is_session_member(uuid),
  private.hosts_booking(uuid)
  to authenticated;
```

`(select auth.uid())` rather than `auth.uid()` is deliberate: Postgres then works it out once per query instead of once per row.

### 7.3 Row Level Security policies, table by table

The first migration already switched RLS on for every table. The `enable row level security` lines are repeated here so each
table's rules read in one place; running them twice is harmless.

```sql
-- profiles -----------------------------------------------------------------
alter table public.profiles enable row level security;

create policy "profiles: read yourself and course mates"
  on public.profiles for select to authenticated
  using ( id = (select auth.uid()) or private.shares_course_with(id) );

create policy "profiles: update yourself"
  on public.profiles for update to authenticated
  using ( id = (select auth.uid()) )
  with check ( id = (select auth.uid()) );

-- rooms --------------------------------------------------------------------
alter table public.rooms enable row level security;

create policy "rooms: signed-in students see active pods"
  on public.rooms for select to authenticated
  using ( is_active );

-- courses ------------------------------------------------------------------
alter table public.courses enable row level security;

create policy "courses: signed-in students see all courses"
  on public.courses for select to authenticated
  using ( true );

-- enrolments ---------------------------------------------------------------
alter table public.enrolments enable row level security;

create policy "enrolments: read your own"
  on public.enrolments for select to authenticated
  using ( user_id = (select auth.uid()) );

create policy "enrolments: enrol yourself"
  on public.enrolments for insert to authenticated
  with check ( user_id = (select auth.uid()) );

create policy "enrolments: leave a course yourself"
  on public.enrolments for delete to authenticated
  using ( user_id = (select auth.uid()) );

-- bookings -----------------------------------------------------------------
alter table public.bookings enable row level security;

create policy "bookings: read your own, joined, or open on your courses"
  on public.bookings for select to authenticated
  using (
    user_id = (select auth.uid())
    or private.is_session_member(id)
    or (is_open and status = 'confirmed' and private.is_enrolled(course_id))
  );

create policy "bookings: book as yourself"
  on public.bookings for insert to authenticated
  with check (
    user_id = (select auth.uid())
    and status = 'confirmed'
    and (course_id is null or private.is_enrolled(course_id))
  );

create policy "bookings: host cancels before the start"
  on public.bookings for update to authenticated
  using ( user_id = (select auth.uid()) and status = 'confirmed' and starts_at > now() )
  with check ( user_id = (select auth.uid()) and status = 'cancelled' );

-- booking_members ----------------------------------------------------------
alter table public.booking_members enable row level security;

create policy "members: see people in sessions you are in or host"
  on public.booking_members for select to authenticated
  using (
    user_id = (select auth.uid())
    or private.is_session_member(booking_id)
    or private.hosts_booking(booking_id)
  );

create policy "members: join as yourself"
  on public.booking_members for insert to authenticated
  with check ( user_id = (select auth.uid()) );

create policy "members: leave as yourself"
  on public.booking_members for delete to authenticated
  using ( user_id = (select auth.uid()) );
```

No table has a delete policy for bookings, and no table has any policy for `anon`. With RLS on, "no policy" means "no access".

### 7.4 Rules that policies cannot express (triggers)

Policies answer "may this student touch this row?". Some rules need counting or looking at other rows, so they are triggers.
Each raises a specific error code that `src/lib/errors.ts` turns into a message ([design, section 5.1](../design/DESIGN.md#51-error-codes-and-what-the-student-sees)).

```sql
-- Only student emails may sign up (THR-01). Runs inside Supabase Auth's insert.
create function private.check_student_email()
returns trigger
language plpgsql security definer set search_path = ''
as $$
begin
  if new.email is null or lower(new.email) not like '%@student.example.ac.uk' then
    raise exception 'Only @student.example.ac.uk addresses can use StudyBuddy'
      using errcode = 'AU001';
  end if;
  return new;
end;
$$;

create trigger check_student_email
  before insert on auth.users
  for each row execute function private.check_student_email();

-- Every new user gets a profile. The display name starts as "New student",
-- never as part of the email, because emails often contain student numbers.
create function private.create_profile()
returns trigger
language plpgsql security definer set search_path = ''
as $$
begin
  insert into public.profiles (id) values (new.id);
  return new;
end;
$$;

create trigger create_profile
  after insert on auth.users
  for each row execute function private.create_profile();

-- Booking rules (THR-04, THR-10).
create function private.enforce_booking_rules()
returns trigger
language plpgsql security definer set search_path = ''
as $$
declare
  local_start time;
  local_end   time;
  upcoming    int;
begin
  if not exists (select 1 from public.rooms where id = new.room_id and is_active) then
    raise exception 'This pod is not available' using errcode = 'BK004';
  end if;

  if new.starts_at <= now() or new.starts_at > now() + interval '7 days' then
    raise exception 'Bookings must start within the next 7 days' using errcode = 'BK002';
  end if;

  local_start := (new.starts_at at time zone 'Europe/London')::time;
  local_end   := (new.ends_at   at time zone 'Europe/London')::time;
  if local_start < time '08:00' or local_end > time '22:00' or local_end <= local_start then
    raise exception 'Pods can be booked between 08:00 and 22:00' using errcode = 'BK003';
  end if;

  -- One quota check at a time per student, so two quick requests cannot both squeeze in.
  perform pg_advisory_xact_lock(hashtext('booking-quota:' || new.user_id::text));

  select count(*) into upcoming
  from public.bookings
  where user_id = new.user_id
    and status = 'confirmed'
    and ends_at > now();

  if upcoming >= 2 then
    raise exception 'You already have 2 upcoming bookings' using errcode = 'BK001';
  end if;

  return new;
end;
$$;

create trigger enforce_booking_rules
  before insert on public.bookings
  for each row execute function private.enforce_booking_rules();

-- At most 8 courses per student (limits fake course claims, section 11).
create function private.enforce_enrolment_limit()
returns trigger
language plpgsql security definer set search_path = ''
as $$
begin
  perform pg_advisory_xact_lock(hashtext('enrolments:' || new.user_id::text));
  if (select count(*) from public.enrolments where user_id = new.user_id) >= 8 then
    raise exception 'You can pick up to 8 courses' using errcode = 'EN001';
  end if;
  return new;
end;
$$;

create trigger enforce_enrolment_limit
  before insert on public.enrolments
  for each row execute function private.enforce_enrolment_limit();

-- Who may join a session, and how many fit.
create function private.enforce_session_rules()
returns trigger
language plpgsql security definer set search_path = ''
as $$
declare
  b      record;
  joined int;
begin
  -- Lock the booking row so two people cannot take the last seat at once.
  select bk.user_id, bk.course_id, bk.is_open, bk.status, bk.ends_at, r.capacity
    into b
    from public.bookings bk
    join public.rooms r on r.id = bk.room_id
   where bk.id = new.booking_id
     for update of bk;

  if not found or not b.is_open or b.status <> 'confirmed' or b.ends_at <= now() then
    raise exception 'This session is not open to join' using errcode = 'SS001';
  end if;

  if b.user_id = new.user_id then
    raise exception 'You are hosting this session' using errcode = 'SS004';
  end if;

  if not exists (
    select 1 from public.enrolments
    where user_id = new.user_id and course_id = b.course_id
  ) then
    raise exception 'Join the course to join its sessions' using errcode = 'SS002';
  end if;

  select count(*) into joined from public.booking_members where booking_id = new.booking_id;
  if joined + 2 > b.capacity then  -- the host takes one seat, the new member another
    raise exception 'This session is full' using errcode = 'SS003';
  end if;

  return new;
end;
$$;

create trigger enforce_session_rules
  before insert on public.booking_members
  for each row execute function private.enforce_session_rules();
```

### 7.5 Read functions the app calls

```sql
-- Busy times for every active pod on one campus day. Times only: no booking ids, no people (THR-07).
create function public.room_busy_slots(p_day date)
returns table (room_id uuid, starts_at timestamptz, ends_at timestamptz)
language sql stable security definer set search_path = ''
as $$
  select b.room_id, b.starts_at, b.ends_at
  from public.bookings b
  join public.rooms r on r.id = b.room_id and r.is_active
  where (select auth.uid()) is not null
    and p_day between (now() at time zone 'Europe/London')::date
                  and (now() at time zone 'Europe/London')::date + 7
    and b.status = 'confirmed'
    and b.starts_at < ((p_day + 1)::timestamp at time zone 'Europe/London')
    and b.ends_at   > (p_day::timestamp at time zone 'Europe/London');
$$;

-- Upcoming open sessions for one course, only for students enrolled on it.
create function public.open_sessions(p_course_id uuid)
returns table (
  booking_id uuid,
  room_name  text,
  starts_at  timestamptz,
  ends_at    timestamptz,
  note       text,
  host_name  text,
  seats_left int,
  joined     boolean
)
language sql stable security definer set search_path = ''
as $$
  select
    b.id,
    r.name,
    b.starts_at,
    b.ends_at,
    b.note,
    p.display_name,
    r.capacity - 1 - (select count(*) from public.booking_members m where m.booking_id = b.id)::int,
    exists (
      select 1 from public.booking_members m
      where m.booking_id = b.id and m.user_id = (select auth.uid())
    )
  from public.bookings b
  join public.rooms r on r.id = b.room_id
  join public.profiles p on p.id = b.user_id
  where private.is_enrolled(p_course_id)
    and b.course_id = p_course_id
    and b.is_open
    and b.status = 'confirmed'
    and b.ends_at > now()
  order by b.starts_at;
$$;

revoke execute on function public.room_busy_slots(date), public.open_sessions(uuid) from public, anon;
grant execute on function public.room_busy_slots(date), public.open_sessions(uuid) to authenticated;
```

### 7.6 What the database tests prove

These pgTAP tests live in `supabase/tests/` and run with `supabase test db`, locally and in CI (task M0.4). Each one signs in
as a test student by setting the JWT claims, then tries something.

| Test | Expected |
|---|---|
| Tom selects Aisha's private booking | 0 rows |
| Tom updates Aisha's booking to `cancelled` | 0 rows changed |
| Aisha updates her own booking's `starts_at` | Permission denied (`42501`): column not granted |
| Aisha inserts a booking with Tom's `user_id` | Permission denied (`42501`) |
| Two overlapping confirmed bookings on one pod | Second fails with `23P01` |
| Back-to-back bookings (18:00 to 19:00, 19:00 to 20:00) | Both succeed |
| Cancel a booking, then book the same slot again | Succeeds |
| Third upcoming booking for one student | Fails with `BK001` |
| Booking starting at 21:30 for 60 minutes | Fails with `BK003` |
| Tom joins an open CS201 session without being enrolled | Fails with `SS002` |
| A sixth person joins a session in a 6-seat pod with 4 members | Fails with `SS003` |
| Tom selects from `enrolments` | Only his own rows |
| Signed-out (`anon`) selects from any table or calls either function | Permission denied |
| Every table in `public` has RLS enabled | True (a test that queries `pg_tables.rowsecurity`, so new tables cannot skip it) |

## 8. Secrets plan

| Secret | Used by | Local | Preview and production | Public? | If it leaks |
|---|---|---|---|---|---|
| `NEXT_PUBLIC_SUPABASE_URL` | Every Supabase client | `.env.local` | Vercel env vars (preview: staging project; production: prod project) | Yes, by design | Nothing to do: it is public. |
| `NEXT_PUBLIC_SUPABASE_ANON_KEY` (newer projects call it the publishable key) | Every Supabase client | `.env.local` | Vercel env vars | Yes, by design. Safe only because of RLS. | Nothing to do, but it is the reason THR-03, THR-04, THR-05 and THR-07 matter. |
| `SUPABASE_SERVICE_ROLE_KEY` (newer projects: the secret key) | `src/server/supabase/admin.ts` only | `.env.local`, local Supabase value only | Vercel env vars, marked Sensitive; preview gets the staging key, never the production one | **No** | Rotate in Supabase (Project Settings, API keys), update Vercel, redeploy. Runbook in [INFRA.md](../infra/INFRA.md#11-runbook). |
| `APP_URL` | Building the sign-in redirect URL | `.env.local` (`http://localhost:3000`) | Production: `https://studybuddy.example`. Preview: unset, falls back to `https://$VERCEL_URL` | Not secret | n/a |
| `NEXT_PUBLIC_SENTRY_DSN` | Sentry SDK | unset (no reporting locally) | Vercel env vars | Yes, by design (it only allows sending events) | Rotate in Sentry if spammed. |
| `SENTRY_AUTH_TOKEN` | Uploading source maps at build time | unset | Vercel env vars (build only) | **No** | Revoke in Sentry, create a new one. |
| Resend API key (SMTP password) | Supabase Auth sending emails | not needed (local Supabase catches emails) | Supabase dashboard, Authentication, SMTP settings, one key per project | **No** | Revoke in Resend, paste a new key into both Supabase projects. |
| `SUPABASE_ACCESS_TOKEN`, `STAGING_DB_PASSWORD`, `PROD_DB_PASSWORD`, `STAGING_PROJECT_REF`, `PROD_PROJECT_REF` | GitHub Actions running migrations | n/a | GitHub Actions secrets; production ones in a `production` environment | **No** (project refs are not secret but are kept together) | Revoke the access token in Supabase, reset the database password, update GitHub secrets. |
| `VERCEL_TOKEN`, `VERCEL_ORG_ID`, `VERCEL_PROJECT_ID` | GitHub Actions deploying production | n/a | GitHub Actions `production` environment | **No** (token); ids are not secret | Revoke the token in Vercel account settings, create a new one. |

Rules for this project:

1. Secrets are only ever read on the server, from environment variables.
2. Nothing secret goes behind a public prefix (`NEXT_PUBLIC_` and friends). vibepatrol `VP002` blocks this in CI.
3. `.env.example` lists every variable name with no real values, and is the only env file in git.
4. The service role key is read in one file, `src/server/supabase/admin.ts`, which starts with `import "server-only"` so the
   build fails if browser code ever imports it.
5. If a secret leaks: rotate it at the provider first, then remove it from the code and history. Follow the runbook in
   [INFRA.md](../infra/INFRA.md#11-runbook).

## 9. Input validation

- **Library:** Zod. One schema per server action in `src/lib/validation.ts`, parsed on the server before anything else runs.
  The same schemas drive form errors in the browser, but the server never trusts that the browser ran them.
- **Risky inputs:**
  - `email`: valid email, lower-cased, must end `@student.example.ac.uk`, max 254 characters.
  - `displayName`: trimmed, 2 to 40 characters, no control characters.
  - `note`: trimmed, max 140 characters, plain text.
  - `startsAt`: ISO date-time, on a 30-minute boundary; `durationMinutes`: one of 30, 60, 90, 120.
  - `roomId`, `courseId`, `bookingId`: UUIDs. `courseCode` in URLs: matches `^[A-Z]{2,4}[0-9]{3,5}$`.
  - `date` in `/rooms?date=`: `YYYY-MM-DD`, today to today plus 7, otherwise redirect to today.
- **Database as the second check:** every limit above also exists as a constraint or trigger, so a direct API call gets the same answer.
- **Output:** names and notes are rendered as text, never as HTML.

## 10. Data privacy

UK GDPR applies because StudyBuddy stores personal data of people in the UK. This section is a plan, not legal advice; the
university's data protection office is asked before launch (open question below).

| Personal data | Why we need it | Stored in | Who can see it | Kept for | How it is deleted |
|---|---|---|---|---|---|
| University email | Sign-in, proving you are a student | Supabase Auth (`auth.users`) | The student; the developer via the dashboard | Until account deletion | `deleteAccount` |
| Display name | Showing hosts on open sessions | `profiles` | The student and students who share a course | Until account deletion | Cascades from account deletion |
| Course choices | Finding course mates' sessions | `enrolments` | Only the student | Until they leave the course or delete the account | Leave course, or account deletion |
| Bookings (pod and time) | The core service | `bookings` | The host; members; course mates if opened. The booking sheet says: "Course mates will see your display name, the pod and the time." | 12 months after the booking ends (scheduled clean-up job, M3) | Clean-up job, or account deletion |
| Session note | Context for an open session | `bookings.note` | Course mates who can see the session | As the booking | As the booking |
| IP address, user agent | Security logs | Vercel and Supabase logs (provider-managed) | The developer | Provider log retention | Expires automatically |

We do not collect phone numbers, photos, student numbers (beyond whatever the email address contains), location tracking, or
any special category data.

## 11. Abuse cases

| Abuse case | Counter-measure |
|---|---|
| **Slot hoarding:** booking every evening "just in case", or friends booking for each other. | 2 upcoming bookings per student, 2 hours each, 7 days ahead, enforced in Postgres. Check-in within 15 minutes or auto-release (US-09, M2). Weekly SQL report of the top 10 bookers during the pilot. |
| **Ghost bookings:** booking and never turning up. | Same limits; check-in in M2; library staff can report a pod as empty and the developer cancels the booking (runbook). |
| **Fake course claims:** enrolling on courses you do not take, to see who studies what or to post sessions there. | Enrolment is self-declared (there is no university API to check it), so we limit the damage: max 8 courses; enrolment lists are private (nobody can list a course's students); course pages show only hosts of open sessions, by display name; only students with a university email can enrol. Accepted residual risk for the pilot. |
| **Creating many accounts** to get around the 2-booking limit. | Only university emails can sign up, and each needs a real inbox. A student has one email, so one account. |
| **Spam or harassment in session notes or display names.** | 140-character limit, plain text, visible only to people on that course. Until reporting arrives (US-11, M2), the pilot admin removes notes and, if needed, deletes accounts by SQL (runbook). |
| **Scraping who books which pods.** | The grid function returns times only. Bookings with names are visible only to the host, members, and course mates for opened sessions. |
| **Sign-in email flooding** (spamming a student or burning our email quota). | Domain check before sending; Supabase Auth rate limits; the daily email cap bounds the worst case. |
| **Joining a session to then cause trouble in person.** | Out of scope for software alone. The host sees who joined; reporting arrives in M2; the library's normal conduct rules apply in pods. |

## 12. Rate limits and spend caps

StudyBuddy calls no paid per-request API except email. Provider caps are in [INFRA.md](../infra/INFRA.md#9-spend-caps-and-billing-alerts).

| Endpoint or feature | Limit | Why this number |
|---|---|---|
| Sign-in link (`requestSignInLink`) | Supabase Auth email rate limits (project setting); Resend free tier daily cap | A student needs a link a few times a month. The caps stop a flood from costing money. |
| `createBooking` | 2 upcoming bookings per student; 30 to 120 minutes; 7 days ahead | Six pods shared by about 100 pilot students. Agreed with the library (PRD assumption). |
| `joinCourse` | 8 courses per student | A full-time student takes 4 to 6 modules a term; 8 leaves room without allowing mass enrolment. |
| `joinSession` | Pod capacity (host included) | Physical seats. |
| All server actions | No extra limit in v1 | Each action is a single cheap query protected by the limits above. If abuse appears, add a Vercel firewall rate-limit rule (runbook). |

## 13. Dependencies, logging and backups

- **Dependencies:** `package-lock.json` committed; CI installs with `npm ci`; Dependabot opens update pull requests weekly for npm
  packages and GitHub Actions. Security updates are merged within a week.
- **Automated safety scan:** [vibepatrol](https://github.com/abdullahafaq/vibepatrol) runs in CI with
  `npx --yes vibepatrol@latest --fail-on high` and blocks merges on high or critical findings.
- **We log:** request ids, user ids (UUIDs), action names, Postgres error codes, slow queries.
- **We never log:** emails, display names, session notes, tokens, cookies, keys, full request bodies.
- **Backups:** daily Supabase backups on the Pro plan from the pilot onwards, plus a restore drill before launch. Details and
  the restore test are in [INFRA.md](../infra/INFRA.md#6-backups-and-restore).

## 14. Security baseline checklist

Copied from the groundwork security baseline. Every item is either planned in a roadmap task or N/A with a reason. Items tagged
**M0** must be done before the first production deploy. Tick each box when its task is merged.

**Secrets and configuration**

- [ ] **SB-01** No secrets in source code. *Planned:* M0.2. *vibepatrol:* `VP001`. **M0**
- [ ] **SB-02** No secret behind a public prefix. Only the Supabase URL, publishable key and Sentry DSN are public. *Planned:* M0.2. *vibepatrol:* `VP002`. **M0**
- [ ] **SB-03** `.env` files git-ignored, `.env.example` committed. *Done by the scaffold; verified in M0.2.* *vibepatrol:* `VP003`, `VP011`. **M0**
- [ ] **SB-04** No key files in the repo. *Planned:* M0.6 (vibepatrol in CI). *vibepatrol:* `VP014`. **M0**
- [ ] **SB-05** Separate secrets per environment; preview never gets production keys. *Planned:* M0.2. **M0**
- **SB-06** Auth and session secrets are long and random. *N/A:* Supabase Auth signs sessions; StudyBuddy holds no session secret of its own. *vibepatrol:* `VP012` still runs.

**Authentication**

- [ ] **SB-07** Managed auth provider (Supabase Auth, magic links). *Planned:* M0.5.
- [ ] **SB-08** Safe session cookies; sign out ends the session. *Planned:* M0.5.
- [ ] **SB-09** Sign-in is rate limited and email-verified; student domain only. *Planned:* M0.4 (domain trigger), M0.7 (rate limits reviewed).

**Authorisation and data access**

- [ ] **SB-10** RLS enabled on every table with explicit policies (section 7). *Planned:* M0.4. *vibepatrol:* `VP005`. **M0**
- [ ] **SB-11** Service role key only in Vercel's server env (M0.2) and read only in `src/server/supabase/admin.ts` (M1.7). *vibepatrol:* `VP006`. **M0**
- **SB-12** Firebase rules deny by default. *N/A:* no Firebase. *vibepatrol:* `VP007` still runs.
- [ ] **SB-13** Authorisation checked on the server for every request (RLS, plus pgTAP tests for IDOR cases in section 7.6). *Planned:* M0.4.

**Input and output**

- [ ] **SB-14** All input validated on the server with Zod, backed by database constraints. *Planned:* M1.1 to M1.7, each action.
- [ ] **SB-15** Queries parameterised: all access goes through supabase-js and SQL functions; no SQL strings built in app code. *Planned:* every task. *vibepatrol:* `VP009`.
- [ ] **SB-16** No untrusted content rendered as HTML. *Planned:* every UI task. *vibepatrol:* `VP010`.
- **SB-17** File uploads restricted. *N/A:* no uploads in v1.

**Web and API**

- [ ] **SB-18** CORS only for our own origins. *Planned:* StudyBuddy sets no CORS headers and has no public API. *vibepatrol:* `VP008`.
- [ ] **SB-19** Debug off in production; generic error pages. *Planned:* M0.1 (`error.tsx` and `not-found.tsx`). *vibepatrol:* `VP013`. **M0**
- [ ] **SB-20** HTTPS and security headers (HSTS, `nosniff`, `Referrer-Policy`, `frame-ancestors 'none'`) in `next.config`. *Planned:* M0.1. CSP added in M2.
- [ ] **SB-21** Public endpoints rate limited: sign-in via Supabase Auth limits; firewall rule if needed. *Planned:* M0.7.

**AI and paid APIs**

- **SB-22** Model calls only on the server. *N/A:* no AI features. *vibepatrol:* `VP004` still runs.
- [ ] **SB-23** Spend capped twice. No AI; email is the only per-use cost: Resend free tier hard limit while free, Supabase spend cap on from Pro. *Planned:* M0.7 and M3.
- **SB-24** Model output treated as untrusted. *N/A:* no AI features.

**Dependencies, repo and CI**

- [ ] **SB-25** Lockfile committed, CI uses `npm ci`. *Done by the scaffold; verified in M0.6.* **M0**
- [ ] **SB-26** Dependabot weekly for npm and GitHub Actions. *Planned:* M0.6.
- [ ] **SB-27** vibepatrol in CI; `main` protected (pull requests with green checks). *Planned:* M0.6. **M0**
- [ ] **SB-28** GitHub secret scanning and push protection on. *Planned:* M0.6.

**Data and privacy**

- [ ] **SB-29** Only necessary personal data; privacy table above; one-student deletion works. *Planned:* M1.7.
- [ ] **SB-30** No secrets or personal data in logs; Sentry without default personal data. *Planned:* M0.1.

**Backups and recovery**

- [ ] **SB-31** Automatic backups and one restore drill before launch. *Planned:* M3 (Supabase Pro + drill), see INFRA.md.
- [ ] **SB-32** Written runbook. *Done:* [INFRA.md, section 11](../infra/INFRA.md#11-runbook).

**Accounts**

- [ ] **SB-33** 2FA on GitHub, Vercel, Supabase, Resend, Sentry, the domain registrar and the owner's email. *Planned:* M0.2. **M0**

## Assumptions to check

- [ ] Supabase allows a `before insert` trigger on `auth.users` on this project's plan (it is the documented pattern for profile
      triggers). If your project offers Supabase's "before user created" Auth hook, that is an equally good home for the email check.
- [ ] Self-declared course enrolment is acceptable to the library for the pilot (fake course claims are limited, not prevented).
- [ ] Showing a host's display name with a pod and time to their course mates is acceptable, given it is opt-in per booking.
- [ ] Bookings older than 12 months can be deleted.

## Open questions

- Does the university's data protection office need to review the pilot, and do we need a privacy notice signed off? (Owner: project owner. Decide by: before M3.)
- Who is the pilot admin allowed to delete abusive accounts? (Owner: project owner with library contact. Decide by: end of M1.)

## Review log

| Date | Change | By |
|---|---|---|
| 2026-12-20 | First version, approved. | Project owner |
