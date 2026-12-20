# StudyBuddy: product requirements (PRD)

| Field         | Value                                                    |
|---------------|----------------------------------------------------------|
| Status        | Approved                                                 |
| Owner         | Project owner (solo student developer)                   |
| Last updated  | 2026-12-20                                               |
| Related       | [Handbook](../HANDBOOK.md) · [Design](../design/DESIGN.md) |

> A PRD (product requirements document) answers "what are we building, for whom, and why". It deliberately says nothing about
> frameworks or databases. Those live in the [architecture](../architecture/ARCHITECTURE.md).

## 1. Summary

StudyBuddy lets students at one university book a library group study pod in under a minute and, if they want company, open
that booking to other students on the same course. It replaces the current mix of walking around the library hoping a pod is
free and asking "anyone revising for CS102 tonight?" in a 400-person group chat. v1 is a web app for one pilot: six library pods
and students on four first and second-year courses. "Done" for v1 means a student can sign in with their university email, book
or cancel a pod, and join a course mate's open session, with no double bookings, ever.

> **Why pros do this:** writing the problem and scope down before any code is the cheapest bug fix there is. A sentence that
> changes here costs a minute. The same change after three weeks of building costs three weeks.

## 2. Problem

The library has six bookable group pods and no booking system for them. In exam season they are taken by 09:30 and then sit
half-empty because one person "holds" a pod for friends who never arrive. Students who want to revise with someone from their
course have no good way to find each other: course group chats are huge and noisy, and first-years often know nobody.

A concrete week: Aisha walks to the library three evenings in a row and finds every pod occupied, twice by a single person with a
laptop. On the fourth evening she finds a pod but revises alone, while two other students on her course are doing the same thing
two floors down.

**How people cope today:** walk in and hope; leave bags on tables to "reserve" pods (against library rules); post in course
WhatsApp groups, where messages get buried in minutes; or give up and revise at home alone.

## 3. Target users

### Persona 1: Aisha, the organised second-year

- **Who:** second-year Computer Science student, lives off campus, plans her week on Sunday evening.
- **Goal:** a guaranteed quiet pod for two-hour revision blocks, and one or two people from CS201 to work through past papers with.
- **Frustration today:** a 25-minute bus ride to find nowhere to sit. Revising alone for a module that is much easier with someone to talk it through.
- **Tech comfort:** high. Uses her phone for everything and expects booking to be as quick as ordering food.

### Persona 2: Tom, the first-year who knows nobody

- **Who:** first-year Economics student in his first term, shy, not active in the course group chat.
- **Goal:** find a low-pressure way to study alongside people on EC101 without having to message strangers first.
- **Frustration today:** sees study groups form among people who already know each other, and does not know how to join one.

## 4. Jobs to be done

1. When I plan my revision week, I want to lock in a pod at a time that suits me, so I can stop gambling on the walk to the library.
2. When I am revising for a specific module, I want to see who else on my course is studying and when, so I can join them without an awkward cold message.
3. When my plans change, I want to cancel in one tap, so I can free the pod for someone else without feeling bad about it.

## 5. Goals and success metrics

| Goal | Metric | Target | Measured how |
|---|---|---|---|
| Students actually use it | Weekly active bookers (made or joined at least one booking that week) | 80 by week 4 of the pilot | SQL query on `bookings` and `booking_members`, run weekly |
| It helps people study together | Share of bookings opened to course mates, and share of those that get at least one joiner | 25% opened; 40% of opened get a joiner | SQL query, run weekly |
| Booking is quick | Time from opening the rooms page to a confirmed booking | Median under 60 seconds | Timed hallway test with 5 students at M1 exit |
| Booking is trustworthy | Double bookings of the same pod and time | 0, ever | Guaranteed by a database rule ([ADR 0003](../architecture/adr/0003-prevent-double-booking-with-exclusion-constraint.md)), checked in tests |

## 6. User stories

Priority uses MoSCoW: **Must** (v1 is pointless without it), **Should** (important, not vital), **Could** (nice to have),
**Won't** (explicitly not in v1). IDs are stable: later documents refer to them.

| ID | Story | Priority | Acceptance criteria |
|---|---|---|---|
| US-01 | As a student, I want to sign in with my university email and no password, so that I do not need another account to remember. | Must | Given a `@student.example.ac.uk` address, when I request a link, then I get a sign-in email and the link signs me in, even if I open it on a different device. Any other domain is refused with a clear message. |
| US-02 | As a new student, I want to set a display name and pick my courses, so that course mates can find my sessions. | Must | I cannot reach the rooms page until I have a display name (2 to 40 characters) and at least one course. I can pick up to 8 courses. |
| US-03 | As a student, I want to see which pods are free on a given day, so that I can pick a time that works. | Must | A grid shows every active pod from 08:00 to 22:00 in 30-minute slots for today and the next 7 days. Taken slots say "Booked" in text, not only by colour. |
| US-04 | As a student, I want to book a free pod for 30 minutes to 2 hours, up to 7 days ahead, so that I have a guaranteed place to study. | Must | Booking takes at most 3 taps from the grid. If someone books the same slot a moment before me, I see "Someone just booked that slot" and the grid refreshes. I can hold at most 2 upcoming bookings. |
| US-05 | As a student, I want to see and cancel my upcoming bookings, so that I can free a pod when my plans change. | Must | "My bookings" lists upcoming bookings soonest first. Cancelling asks once to confirm, then frees the slot for everyone immediately. |
| US-06 | As a student, I want to open my booking to students on one of my courses, so that others can join me. | Must | When booking I can tick "Open to course mates", choose one of my courses and add an optional note (up to 140 characters). |
| US-07 | As a student, I want to see open sessions for my courses and join or leave one, so that I can study with people on my course. | Must | Each of my courses has a page listing upcoming open sessions with time, pod, host display name, note and seats left. Joining fails politely when the session is full. |
| US-08 | As a student, I want to delete my account, so that my data is gone when I stop using StudyBuddy. | Must | After typing DELETE to confirm, my profile, enrolments, bookings and session memberships are removed and I am signed out. |
| US-09 | As a student, I want an unused booking to be released if nobody checks in, so that pods are not held by people who never turn up. | Should | If the host has not checked in 15 minutes after the start, the booking is cancelled and the slot reopens. |
| US-10 | As a student, I want a reminder email an hour before my booking, so that I do not forget. | Should | One email per booking, sent 60 minutes before the start, with a cancel link. |
| US-11 | As a student, I want to report a session note or a user, so that harassment and spam get dealt with. | Should | A "Report" link on every open session records the report for the pilot admin to review. |
| US-12 | As a student, I want to add a booking to my calendar, so that it sits next to my lectures. | Could | A "Add to calendar" button downloads an `.ics` file for the booking. |
| US-13 | As a student, I want to filter pods by features (whiteboard, screen), so that I get the right room for the work. | Could | Filter chips above the grid hide pods without the chosen features. |
| US-14 | As a student, I want to chat with people in my session. | Won't | Not in v1. See "Not in v1" below. |
| US-15 | As a student, I want weekly recurring bookings. | Won't | Not in v1. Recurring bookings are the easiest way to hoard pods. |

## 7. Scope

### In v1 (the MVP)

- Sign in with a university email link, no passwords (US-01).
- Choose a display name and up to 8 courses (US-02).
- See free pods by day and book one for 30 minutes to 2 hours, up to 7 days ahead, with at most 2 upcoming bookings (US-03, US-04).
- See and cancel your bookings (US-05).
- Open a booking to course mates, browse open sessions for your courses, join and leave them (US-06, US-07).
- Delete your account and all your data (US-08).

This is sized for about four to five weeks at 12 hours a week, which is the time available (see Constraints).

### Not in v1 (non-goals)

- **Chat or messaging** between students (US-14). A session note covers "bring past papers"; real conversation happens in person.
- **Recurring bookings** (US-15).
- **More than one university**, or rooms outside the six pilot pods.
- **An admin dashboard.** During the pilot, pods and courses are managed with SQL in seed files and migrations.
- **Integration with the university timetable or official room booking system.**
- **Native mobile apps.** The web app must work well on a phone browser instead.
- **Verifying that a student is really enrolled on a course.** There is no API for it. See the abuse cases in the [threat model](../security/THREAT-MODEL.md).
- Payments, ratings of study partners, public profiles, photos.

### Later (ideas parked for after v1)

- Check-in and automatic release of no-show bookings (US-09), reminder emails (US-10), reporting (US-11): planned for M2.
- Calendar export (US-12) and pod feature filters (US-13).
- Waitlist for a fully booked slot.
- Other buildings and other universities, if the pilot works.

## 8. Constraints

| Constraint | Detail |
|---|---|
| Time | About 12 hours a week (weekday evenings plus a Sunday afternoon). |
| Deadline | Pilot starts Monday 8 March 2027, in time for the run-up to summer exams. |
| Budget | £0 a month while building. Up to £30 a month once real students use it. |
| Skills | Comfortable with JavaScript and basic React from a university module. New to TypeScript, SQL and deployment. Uses an AI coding assistant. |
| Team | One developer. One contact in the library who controls the pods. |
| Platform | Mobile-first web app. Must work in current Chrome, Safari and Firefox on phones and laptops. |
| Legal or policy | Stores personal data of UK students (emails, names, course choices), so UK GDPR applies. The library must agree to the booking rules. No users under 18 expected; first-years under 18 are rare but possible. |

## 9. Risks

| Risk | Likelihood | Impact | Mitigation |
|---|---|---|---|
| The library keeps letting people walk into pods, so bookings are not respected. | M | H | Agree the pilot rules with the library before M1 ends; a printed QR code on each pod door shows the day's bookings. |
| Students do not open sessions to others, so the "find people" half never happens. | M | M | Make "Open to course mates" one tick when booking; measure the share weekly; interview 5 students at M1 exit. |
| Magic link emails land in university spam filters. | M | H | Send from a verified domain with SPF, DKIM and DMARC; test with real student inboxes in M0; ask university IT to allow-list if needed. |
| Slot hoarding moves online (people book every evening "just in case"). | H | M | Hard limits: 2 upcoming bookings, 2 hours each, 7 days ahead. Check-in and auto-release in M2. |
| Scope creep (chat, recurring bookings, admin UI) delays the pilot. | H | M | This "Not in v1" list. Any new idea goes to "Later" first. |
| The single developer runs out of time during coursework deadlines. | M | H | Small tasks (half a day or less) so progress survives busy weeks; M2 can slip without hurting the pilot. |

## 10. Assumptions to check

This brief was written in Express mode, so these were assumed rather than asked. Confirm or correct each one.

- [ ] The pilot runs at one university whose student emails all end in `@student.example.ac.uk` (placeholder domain: replace with the real one).
- [ ] The library will give StudyBuddy control of six group pods for the pilot and stop other ways of reserving them.
- [ ] Opening hours for pods are 08:00 to 22:00 every day, in UK time.
- [ ] Booking limits (30 minutes to 2 hours, up to 7 days ahead, at most 2 upcoming) are acceptable to the library.
- [ ] The four pilot courses are CS102, CS201, EC101 and MA110 (placeholders).
- [ ] Students are happy for course mates to see their chosen display name. Nothing else about them is shown.

## 11. Open questions

| Question | Owner | Decide by |
|---|---|---|
| Who is the pilot admin who handles reports and misbehaving accounts? | Project owner with the library contact | End of M1 |
| Does the university require a data protection review for a student-run pilot? | Project owner (ask the university data protection office) | Before M3 launch |
| Should a host be able to remove someone from their open session? | Project owner | M2 planning |

## Change log

| Date | Change |
|---|---|
| 2026-12-20 | First version, written in Express mode and approved. |
