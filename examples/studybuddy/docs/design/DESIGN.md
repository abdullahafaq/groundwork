# StudyBuddy: design

| Field         | Value                                                     |
|---------------|-----------------------------------------------------------|
| Status        | Approved                                                  |
| Owner         | Project owner                                             |
| Last updated  | 2026-12-20                                                |
| Based on      | [PRD](../product/PRD.md)                                  |

## 1. Overview

StudyBuddy has three ideas: **pods** you can book, **bookings** that hold a pod for a time, and **courses** that let a booking be
opened to other students. Everything else (profiles, enrolments, session members) exists to connect those three. Every flow,
screen and action below points back to a user story in the [PRD](../product/PRD.md).

A few words used throughout:

| Word | Meaning here |
|---|---|
| Pod | A bookable group study room in the library. Stored in the `rooms` table. |
| Slot | A 30-minute block of time, starting on the hour or half hour. |
| Booking | One student holding one pod for 1 to 4 slots (30 minutes to 2 hours). |
| Open session | A booking the host has opened to students on one of their courses. |
| Host | The student who made the booking. |
| Member | A student who joined someone else's open session. |
| Campus time | UK time (`Europe/London`). All times on screen are campus time, whatever the device's time zone. |

## 2. Core user flows

### Flow 1: First sign-in and onboarding (covers US-01, US-02)

1. Tom opens StudyBuddy and taps **Sign in**.
2. He types his university email. Anything not ending in `@student.example.ac.uk` is refused before an email is sent.
3. The page changes to "Check your inbox". He opens the email on his phone and taps the link.
4. The link lands on `/auth/confirm`, which signs him in on that device and sends him to `/onboarding` because he is new.
5. He picks a display name ("Tom R") and ticks EC101. He can pick up to 8 courses.
6. He taps **Done** and lands on the rooms grid for today.

### Flow 2: Book a pod and open it to course mates (covers US-03, US-04, US-06)

1. Aisha opens **Rooms**. The grid shows today, 08:00 to 22:00, one row per pod.
2. She switches to Thursday with the day picker.
3. She taps the 18:00 slot on Pod 3. A booking sheet slides up.
4. She picks a length (30, 60, 90 or 120 minutes). Lengths that would run into another booking or past 22:00 are disabled.
5. She ticks **Open to course mates**, picks CS201 and adds a note: "Past papers 2023 and 2024".
6. She taps **Book**. The server checks the rules and saves the booking.
7. The sheet shows "Booked: Pod 3, Thu 18:00 to 20:00" with a link to **My bookings**.

```mermaid
flowchart TD
    A["Open Rooms"] --> B{"Signed in?"}
    B -- "No" --> L["Sign in: enter student email"]
    L --> M["Open the link in the email"]
    M --> C["/auth/confirm signs you in"]
    C --> O{"Finished onboarding?"}
    O -- "No" --> P["Onboarding: display name and courses"]
    P --> G
    O -- "Yes" --> G
    B -- "Yes" --> G["Pod grid for the chosen day"]
    G --> S["Tap a free slot"]
    S --> T["Booking sheet: length, open to course mates, course, note"]
    T --> U["createBooking on the server"]
    U -- "Saved" --> V["Booked. Shows in My bookings"]
    U -- "Slot just taken" --> W["Someone just booked that slot. Grid refreshes"]
    U -- "Already 2 upcoming" --> X["You already have 2 upcoming bookings. Link to My bookings"]
    U -- "Outside the rules" --> Y["Plain message saying which rule, sheet stays open"]
    W --> G
```

### Flow 3: Join an open session (covers US-07)

1. Tom opens **Courses**, then EC101.
2. He sees upcoming open sessions: time, pod, host display name, note and seats left.
3. He taps **Join** on "Wed 14:00, Pod 1, hosted by Priya, 3 seats left".
4. The session moves to the top under "You're in" and appears in **My bookings** as "Joined".
5. If he changes his mind he taps **Leave**. No confirmation needed: leaving is easy to undo by joining again.

### Flow 4: Cancel a booking (covers US-05)

1. Aisha opens **My bookings**. Upcoming bookings are listed soonest first, hosted and joined together.
2. She taps **Cancel** on a booking she hosts. A dialog asks "Cancel Pod 3, Thu 18:00? Two people have joined." with **Keep it** and **Cancel booking**.
3. The booking is cancelled, the slot is free on the grid straight away, and members see it marked "Cancelled by host".

### Flow 5: Delete account (covers US-08)

1. In **Settings**, Tom taps **Delete my account**.
2. The page explains what will be deleted and that it cannot be undone, and asks him to type `DELETE`.
3. The server deletes his auth user. The database deletes everything linked to it (profile, enrolments, bookings, memberships).
4. He is signed out and sees "Your account and data have been deleted."

> **Why pros do this:** walking a flow step by step is how you discover the screens and states you forgot. "What if two people
> tap the same slot at the same second?" is a design question here, and a nasty production bug if nobody asks it.

## 3. Screens

| ID | Screen | Route | Purpose | Stories | Empty state | Loading | Error state |
|---|---|---|---|---|---|---|---|
| SC-01 | Landing | `/` | Explain StudyBuddy in one screen, link to sign in. Redirects to `/rooms` if signed in. | US-01 | n/a | n/a | n/a |
| SC-02 | Sign in | `/login` | Request a sign-in link; then show "Check your inbox". | US-01 | n/a | Button shows "Sending..." and is disabled | Wrong domain; too many requests ("Wait a minute and try again"); expired link (`?error=link-expired`) |
| SC-03 | Onboarding | `/onboarding` | Set display name and courses. | US-02 | Course list always has the 4 pilot courses | Skeleton list | Name too short or long; more than 8 courses |
| SC-04 | Rooms grid | `/rooms?date=YYYY-MM-DD` | See free and booked slots per pod for one day. | US-03 | "No pods are open on this day" (all pods inactive) | Skeleton grid, same size as the real one, so nothing jumps | "Could not load pods. Retry" with a retry button; past dates redirect to today |
| SC-05 | Booking sheet | Sheet on SC-04 | Choose length, open to course mates, course, note; confirm. | US-04, US-06 | "Join a course to open sessions" if the student has none | **Book** shows a spinner and is disabled | One message per rule (see section 5.1); sheet stays open with the inputs kept |
| SC-06 | My bookings | `/bookings` | Upcoming hosted and joined bookings; cancel or leave. | US-05, US-07 | "Nothing booked yet. Find a pod" linking to SC-04 | Skeleton list | "Could not cancel. Try again"; cancelled by host shown as a label, not an error |
| SC-07 | My courses | `/courses` | List my courses with the number of upcoming open sessions. | US-07 | "You have not picked any courses yet" linking to SC-09 | Skeleton list | Retry message |
| SC-08 | Course sessions | `/courses/[code]` | Open sessions for one course; join or leave. | US-07 | "No open sessions for CS201 yet. Book a pod and open it" | Skeleton list | Not enrolled: "Join CS201 in Settings to see its sessions"; full: "This session just filled up" |
| SC-09 | Settings | `/settings` | Edit display name and courses, sign out, delete account. | US-02, US-08 | n/a | Skeleton form | Validation messages under each field; deletion failure keeps the account and says so |

### Navigation

Signed-in pages share a bottom tab bar on phones and a top bar on wider screens: **Rooms** (SC-04), **My bookings** (SC-06),
**Courses** (SC-07), **Settings** (SC-09). Signed-out visitors only reach SC-01 and SC-02. A signed-in student without a display
name or any course is sent to SC-03 from every page until onboarding is finished.

## 4. Data model

Six tables in Postgres, plus the `auth.users` table that Supabase Auth manages. Times are stored as `timestamptz` (a point in
time in UTC) and shown in campus time.

```mermaid
erDiagram
    AUTH_USERS ||--|| PROFILES : "has one"
    PROFILES ||--o{ ENROLMENTS : "enrols in"
    COURSES ||--o{ ENROLMENTS : "has"
    PROFILES ||--o{ BOOKINGS : "hosts"
    ROOMS ||--o{ BOOKINGS : "is booked by"
    COURSES |o--o{ BOOKINGS : "is opened to"
    BOOKINGS ||--o{ BOOKING_MEMBERS : "has"
    PROFILES ||--o{ BOOKING_MEMBERS : "joins as"

    PROFILES {
        uuid id PK "same id as auth.users"
        text display_name "2 to 40 chars"
        timestamptz onboarded_at "null until onboarding is done"
        timestamptz created_at
    }
    ROOMS {
        uuid id PK
        text name "unique, e.g. Pod 3"
        text building
        smallint capacity "1 to 12"
        text_array features "e.g. whiteboard, screen"
        boolean is_active
    }
    COURSES {
        uuid id PK
        text code "unique, e.g. CS201"
        text title
    }
    ENROLMENTS {
        uuid user_id PK, FK
        uuid course_id PK, FK
        timestamptz created_at
    }
    BOOKINGS {
        uuid id PK
        uuid room_id FK
        uuid user_id FK "the host"
        uuid course_id FK "null unless opened to a course"
        timestamptz starts_at
        timestamptz ends_at
        boolean is_open
        text note "up to 140 chars"
        text status "confirmed or cancelled"
        timestamptz created_at
    }
    BOOKING_MEMBERS {
        uuid booking_id PK, FK
        uuid user_id PK, FK
        timestamptz joined_at
    }
```

### Entities

**profiles**: one row per student, created automatically when they first sign in. Holds only what other students may see.

| Field | Type | Required | Notes |
|---|---|---|---|
| id | uuid | Yes | Same id as the Supabase Auth user. Deleting the auth user deletes the profile. |
| display_name | text | Yes | 2 to 40 characters. Starts as "New student"; onboarding replaces it. The email address is never copied here. |
| onboarded_at | timestamptz | No | Set when the student finishes onboarding. Null means "send them to `/onboarding`". |
| created_at | timestamptz | Yes | Set by the database. |

**rooms**: the six pilot pods. Managed by migrations and `supabase/seed.sql`, not by students.

| Field | Type | Required | Notes |
|---|---|---|---|
| id | uuid | Yes | Generated. |
| name | text | Yes | Unique. "Pod 1" to "Pod 6". |
| building | text | Yes | "Main Library, Level 2". |
| capacity | smallint | Yes | 1 to 12. Includes the host. |
| features | text[] | Yes | Tags such as `whiteboard`, `screen`. Empty list by default. |
| is_active | boolean | Yes | Inactive pods are hidden and cannot be booked. |

**courses**: the pilot courses, seeded. Students cannot create courses.

| Field | Type | Required | Notes |
|---|---|---|---|
| id | uuid | Yes | Generated. |
| code | text | Yes | Unique, 2 to 4 capital letters then 3 to 5 digits, e.g. `CS201`. Used in URLs. |
| title | text | Yes | "Data Structures and Algorithms". |

**enrolments**: which courses a student says they take. Self-declared (see the abuse cases in the threat model).

| Field | Type | Required | Notes |
|---|---|---|---|
| user_id | uuid | Yes | The student. Defaults to the signed-in user; the client never sends it. |
| course_id | uuid | Yes | The course. A student has at most 8 enrolments. |
| created_at | timestamptz | Yes | Set by the database. |

**bookings**: one pod held for one time range by one host.

| Field | Type | Required | Notes |
|---|---|---|---|
| id | uuid | Yes | Generated. |
| room_id | uuid | Yes | The pod. Must be active when booked. |
| user_id | uuid | Yes | The host. Defaults to the signed-in user; the client never sends it. |
| course_id | uuid | No | Required when `is_open` is true, and the host must be enrolled on it. |
| starts_at, ends_at | timestamptz | Yes | On a 30-minute boundary; 30 minutes to 2 hours long; between 08:00 and 22:00 campus time; starts within the next 7 days. |
| is_open | boolean | Yes | Open to course mates. Default false. |
| note | text | No | Up to 140 characters, shown to course mates as plain text. |
| status | text | Yes | `confirmed` or `cancelled`. Bookings are never deleted by students, only cancelled, so history stays intact. |
| created_at | timestamptz | Yes | Set by the database. |

**booking_members**: students who joined someone else's open session.

| Field | Type | Required | Notes |
|---|---|---|---|
| booking_id | uuid | Yes | The open session. |
| user_id | uuid | Yes | The member. Defaults to the signed-in user. Host plus members never exceed the pod's capacity. |
| joined_at | timestamptz | Yes | Set by the database. |

### Schema sketch (becomes the first migration)

This is the shape of `supabase/migrations/<timestamp>_schema.sql` (task M0.3). It switches Row Level Security (RLS) on for every
table straight away; the policies, grants and rule-checking triggers come in a second migration and are written out in full in the
[threat model](../security/THREAT-MODEL.md#7-authorisation-rules-who-can-do-what).

```sql
create extension if not exists btree_gist with schema extensions;

create table public.profiles (
  id            uuid primary key references auth.users (id) on delete cascade,
  display_name  text not null default 'New student'
                check (char_length(display_name) between 2 and 40),
  onboarded_at  timestamptz,
  created_at    timestamptz not null default now()
);

create table public.rooms (
  id         uuid primary key default gen_random_uuid(),
  name       text not null unique,
  building   text not null,
  capacity   smallint not null check (capacity between 1 and 12),
  features   text[] not null default '{}',
  is_active  boolean not null default true
);

create table public.courses (
  id     uuid primary key default gen_random_uuid(),
  code   text not null unique check (code ~ '^[A-Z]{2,4}[0-9]{3,5}$'),
  title  text not null
);

create table public.enrolments (
  user_id     uuid not null default auth.uid() references public.profiles (id) on delete cascade,
  course_id   uuid not null references public.courses (id),
  created_at  timestamptz not null default now(),
  primary key (user_id, course_id)
);

create table public.bookings (
  id          uuid primary key default gen_random_uuid(),
  room_id     uuid not null references public.rooms (id),
  user_id     uuid not null default auth.uid() references public.profiles (id) on delete cascade,
  course_id   uuid references public.courses (id),
  starts_at   timestamptz not null,
  ends_at     timestamptz not null,
  is_open     boolean not null default false,
  note        text check (char_length(note) <= 140),
  status      text not null default 'confirmed' check (status in ('confirmed', 'cancelled')),
  created_at  timestamptz not null default now(),
  constraint bookings_length check (
    ends_at - starts_at between interval '30 minutes' and interval '2 hours'
  ),
  constraint bookings_half_hour_slots check (
    mod(extract(epoch from starts_at)::numeric, 1800) = 0
    and mod(extract(epoch from ends_at)::numeric, 1800) = 0
  ),
  constraint bookings_open_needs_course check (not is_open or course_id is not null),
  -- No two confirmed bookings for the same pod may overlap. See ADR 0003.
  constraint bookings_no_overlap exclude using gist (
    room_id with =,
    tstzrange(starts_at, ends_at, '[)') with &&
  ) where (status = 'confirmed')
);

create table public.booking_members (
  booking_id  uuid not null references public.bookings (id) on delete cascade,
  user_id     uuid not null default auth.uid() references public.profiles (id) on delete cascade,
  joined_at   timestamptz not null default now(),
  primary key (booking_id, user_id)
);

create index bookings_host_upcoming on public.bookings (user_id, starts_at) where status = 'confirmed';
create index bookings_open_by_course on public.bookings (course_id, starts_at) where is_open and status = 'confirmed';
create index booking_members_user on public.booking_members (user_id);

-- RLS on from the very first migration. With no policies yet, nobody can read or write
-- these tables through the API until the access rules migration adds them.
alter table public.profiles        enable row level security;
alter table public.rooms           enable row level security;
alter table public.courses         enable row level security;
alter table public.enrolments      enable row level security;
alter table public.bookings        enable row level security;
alter table public.booking_members enable row level security;
```

> **Why pros do this:** the data model outlives everything else. You can redesign every screen in a weekend, but changing how
> data is stored once real people depend on it needs migrations, backfills and care. Putting the rules (lengths, slot sizes,
> no overlaps) in the database means no bug in the app can break them.

## 5. Actions (API surface)

StudyBuddy has no separate REST API. Reads happen in **server components** (React components that run on the server) and writes
happen in **server actions** (functions the browser calls through a form, which run on the server). Both talk to Postgres **as
the signed-in student**, so RLS applies to every query. Every write validates its input with a Zod schema first.

| ID | Action | Kind | Input | Output | Signed in? | Who can call | Stories |
|---|---|---|---|---|---|---|---|
| AC-01 | `requestSignInLink` | Write (server action) | `{ email }` | "Check your inbox" or an error | No | Anyone; only student domain addresses get an email | US-01 |
| AC-02 | `GET /auth/confirm` | Route handler | `?token_hash=...&type=email` | Sets the session cookie, redirects to `/onboarding` or `/rooms` | No | Whoever holds a valid, unexpired link | US-01 |
| AC-03 | `signOut` | Write | none | Redirect to `/` | Yes | The student | US-01 |
| AC-04 | `saveProfile` | Write | `{ displayName }` | Updated profile; sets `onboarded_at` once the student has a name and at least one course | Yes | The student, own profile only | US-02 |
| AC-05 | `joinCourse` | Write | `{ courseId }` | Enrolment | Yes | The student, for themselves | US-02 |
| AC-06 | `leaveCourse` | Write | `{ courseId }` | none | Yes | The student, own enrolments only | US-02 |
| AC-07 | `getRoomGrid` | Read | `{ date }` (today to today + 7) | Active pods plus busy time ranges for that day, from the `room_busy_slots` database function (no names) | Yes | Any signed-in student | US-03 |
| AC-08 | `createBooking` | Write | `{ roomId, startsAt, durationMinutes, isOpen, courseId?, note? }` | The new booking or an error code | Yes | Any onboarded student | US-04, US-06 |
| AC-09 | `cancelBooking` | Write | `{ bookingId }` | none | Yes | The host, before the start time | US-05 |
| AC-10 | `listMyBookings` | Read | none | Upcoming hosted and joined bookings | Yes | The student | US-05, US-07 |
| AC-11 | `listOpenSessions` | Read | `{ courseCode }` | Upcoming open sessions with host name, note, seats left, from the `open_sessions` database function | Yes | Students enrolled on that course | US-07 |
| AC-12 | `joinSession` | Write | `{ bookingId }` | Membership | Yes | Students enrolled on the session's course, not the host | US-07 |
| AC-13 | `leaveSession` | Write | `{ bookingId }` | none | Yes | The member | US-07 |
| AC-14 | `deleteAccount` | Write | `{ confirm: "DELETE" }` | Signs out, redirects to `/` | Yes | The student, own account only | US-08 |
| AC-15 | `GET /api/health` | Route handler | none | `{ "status": "ok" }` | No | Anyone (used by the uptime monitor) | n/a |

Every server action returns the same shape, so the UI handles errors in one way:

```ts
type ActionResult<T> =
  | { ok: true; data: T }
  | { ok: false; error: { code: string; message: string } };
```

### 5.1 Error codes and what the student sees

The database enforces the booking rules and raises a specific error code when one is broken. `src/lib/errors.ts` maps each code
to a message. Custom codes are five characters, as Postgres requires.

| Code | Raised by | Message shown |
|---|---|---|
| `23P01` | Overlap rule (Postgres "exclusion violation") | "Someone just booked that slot. Pick another time." |
| `BK001` | Booking quota | "You already have 2 upcoming bookings. Cancel one to book another." |
| `BK002` | Booking window | "You can book from now up to 7 days ahead." |
| `BK003` | Opening hours | "Pods can be booked between 08:00 and 22:00." |
| `BK004` | Pod not active | "This pod is not available any more." |
| `SS001` | Session not joinable | "This session is not open to join any more." |
| `SS002` | Not enrolled | "Join this course in Settings to join its sessions." |
| `SS003` | Session full | "This session just filled up." |
| `SS004` | Joining own session | "You are hosting this one." |
| `EN001` | Enrolment limit | "You can pick up to 8 courses." |
| `AU001` | Non-student email at sign-up | "Use your @student.example.ac.uk email." |
| `23514` | Any other check constraint | "That booking is not allowed. Check the time and length." |
| `42501` | RLS refused the write | "You can't do that." (also reported to error tracking, because the UI should never allow it) |
| anything else | Unexpected | "Something went wrong. Try again." (reported to error tracking) |

## 6. Edge cases

| Case | What the product does |
|---|---|
| Two students tap the same slot at the same moment | The database accepts the first insert and rejects the second with `23P01` ([ADR 0003](../architecture/adr/0003-prevent-double-booking-with-exclusion-constraint.md)). The second student sees "Someone just booked that slot" and a refreshed grid. |
| A student double-taps **Book** | The button disables on the first tap. If two requests still arrive, the overlap rule rejects the second because it is the same pod and time. |
| A student opens two tabs and books twice to beat the 2-booking limit | The quota check takes a per-student lock, so the two requests run one after the other and the third booking fails with `BK001`. |
| A booking would end after 22:00 or start before 08:00 | Those lengths are disabled in the sheet; the database rejects them anyway with `BK003`. |
| The clocks change (last Sunday of March and October) | Slots are generated in campus time, so the grid always shows 08:00 to 22:00. Storage is UTC, so no booking moves. |
| A student's phone is set to another time zone | Every time is shown in campus time with a small "UK time" label. |
| The sign-in link is opened on a different device from where it was requested | Works: the link carries a one-time token hash, not a browser-specific code. |
| The sign-in link is old or already used | `/auth/confirm` redirects to `/login?error=link-expired`: "That link has expired. Send a new one." |
| The host cancels an open session that has members | Members see it in **My bookings** labelled "Cancelled by host". (Email notice comes with reminders in M2.) |
| A member leaves the course after joining a session | Their membership stays until the session ends. They stop seeing other open sessions for that course. |
| A pod is marked inactive with future bookings | Not possible from the app in v1. The runbook in [INFRA.md](../infra/INFRA.md#11-runbook) says to cancel those bookings first, by SQL, and tell the hosts. |
| A student deletes their account while hosting a session with members | Their bookings are deleted with the account, which frees the pod. Members lose that session from their list. |
| The grid is opened for a past date or more than 7 days ahead | Redirects to today. |
| Someone writes something nasty in a session note | Notes are 140 characters, plain text, visible only to students on that course. Reporting arrives in M2 (US-11); until then the runbook covers removing a note by SQL. |

## 7. Accessibility basics

- [ ] Every action works with a keyboard alone. The grid is a table with row and column headers; arrow keys move between slots.
- [ ] Text contrast meets WCAG AA (4.5:1 for normal text), in both light and dark mode.
- [ ] Every icon button has a text label.
- [ ] Forms have visible labels (not just placeholder text) and errors say how to fix the problem.
- [ ] Nothing depends on colour alone to carry meaning: booked slots say "Booked", your own say "Yours".
- [ ] Layout works at 200% zoom and on a 360-pixel-wide phone. The grid scrolls sideways with the pod names pinned.
- [ ] Motion can be reduced: the booking sheet appears without sliding when "reduce motion" is on.
- [ ] Times are written as 24-hour clock text ("18:00 to 20:00"), which screen readers read clearly.

## 8. Copy and tone

- **Voice:** friendly and short, like a helpful course mate. British English.
- **Rules:** say what happened and what to do next; never blame the student; no jargon ("session expired", not "JWT invalid");
  name the pod, the day and the time in every confirmation.
- **Example error message:** "Someone just booked that slot. Pick another time."
- **Example empty state:** "No open sessions for CS201 yet. Book a pod and open it, and you'll be the first."

## 9. Assumptions to check

- [ ] Pods hold 4 or 6 people (seeded as Pods 1 to 4 with capacity 4, Pods 5 and 6 with capacity 6).
- [ ] Session notes are useful enough to keep, despite the moderation work they create.
- [ ] Showing only the host's display name (not members' names) on the course page is the right amount of visibility. Members see each other once they have joined.
- [ ] A host cannot remove a member in v1.

## 10. Open questions

| Question | Owner | Decide by |
|---|---|---|
| Should cancelled bookings be kept forever, or deleted after the pilot? (Proposed: delete bookings older than 12 months, see the threat model.) | Project owner | M3 |
| Is a QR code on each pod door, showing that day's bookings, worth building for the library? | Project owner with library contact | M2 planning |

## Change log

| Date | Change |
|---|---|
| 2026-12-20 | First version, approved. |
| 2026-12-20 | Stack phase: added Postgres types, the schema sketch and how each action runs (server components, server actions, Zod). |
