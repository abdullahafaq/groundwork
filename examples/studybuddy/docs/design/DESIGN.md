# StudyBuddy: design

Status: Approved · Owner: project owner · Updated: 2026-12-20 · Based on: `docs/product/PRD.md`

## 1. Overview
A mobile-friendly web app with nine screens. Students sign in with an emailed link, pick a day, see which library pods are free, book one, and can open the booking to course mates who join from their course page. Primary device: phone.

Words used here: a **pod** is a bookable group study room (the `rooms` table); a **slot** is 30 minutes starting on the hour or half hour; a **booking** is one student holding one pod for 1 to 4 slots; an **open session** is a booking opened to one course; the **host** made the booking, a **member** joined it. All times on screen are campus time (`Europe/London`).

## 2. Flows
### Flow 1: First sign-in (US-01, US-02)
1. Tom taps **Sign in** and types his university email. Other domains are refused before any email is sent.
2. He opens the emailed link on his phone. It signs him in and, because he is new, sends him to onboarding.
3. He picks a display name and ticks EC101 (up to 8 courses), taps **Done**, and lands on today's grid.

### Flow 2: Book a pod and open it (US-03, US-04, US-06)
1. Aisha opens **Rooms**, picks Thursday and taps 18:00 on Pod 3. A booking sheet opens.
2. She picks a length (lengths that hit another booking or pass 22:00 are disabled), ticks **Open to course mates**, picks CS201 and adds a note.
3. She taps **Book**. The server checks the rules and saves it. The sheet shows "Booked: Pod 3, Thu 18:00 to 20:00".

If it goes wrong: slot just taken ("Someone just booked that slot", grid refreshes), already 2 upcoming (link to My bookings), outside the rules (a plain message naming the rule, the sheet stays open).

```mermaid
flowchart TD
    A["Open Rooms"] --> B{"Signed in?"}
    B -- "No" --> L["Sign in with the emailed link"]
    L --> G
    B -- "Yes" --> G["Pod grid for the day"]
    G --> T["Tap a free slot: booking sheet"]
    T --> U["createBooking on the server"]
    U -- "Saved" --> V["Booked, shown in My bookings"]
    U -- "Slot just taken" --> W["Message, grid refreshes"]
    U -- "A rule fails" --> Y["Message names the rule, sheet stays open"]
    W --> G
```

Other flows: join an open session (US-07), cancel a booking (US-05), delete account (US-08), each one short and written the same way.

## 3. Screens
| ID | Screen | Purpose | Stories | Empty | Loading | Error |
|---|---|---|---|---|---|---|
| SC-01 | Landing `/` | Explain it, link to sign in | US-01 | n/a | n/a | n/a |
| SC-02 | Sign in `/login` | Request a link, then "Check your inbox" | US-01 | n/a | Button says "Sending..." | Wrong domain, too many requests, expired link |
| SC-03 | Onboarding | Display name and courses | US-02 | Four pilot courses always listed | Skeleton list | Name length, more than 8 courses |
| SC-04 | Rooms grid | Free and booked slots per pod for one day | US-03 | "No pods are open on this day" | Skeleton grid, same size | "Could not load pods. Retry" |
| SC-05 | Booking sheet | Length, open to course mates, course, note | US-04, US-06 | "Join a course to open sessions" | Spinner on Book | One message per rule, inputs kept |
| SC-06 | My bookings | Hosted and joined bookings; cancel or leave | US-05, US-07 | "Nothing booked yet. Find a pod" | Skeleton list | "Could not cancel. Try again" |
| SC-07 | My courses | Courses with upcoming open sessions | US-07 | "You have not picked any courses yet" | Skeleton list | Retry message |
| SC-08 | Course sessions | Open sessions for one course; join or leave | US-07 | "No open sessions for CS201 yet. Book a pod and open it" | Skeleton list | Not enrolled; "This session just filled up" |
| SC-09 | Settings | Edit name and courses, sign out, delete account | US-02, US-08 | n/a | Skeleton form | Messages under each field |

## 4. Data model
```mermaid
erDiagram
    PROFILES ||--o{ ENROLMENTS : has
    COURSES ||--o{ ENROLMENTS : has
    PROFILES ||--o{ BOOKINGS : hosts
    ROOMS ||--o{ BOOKINGS : holds
    BOOKINGS ||--o{ BOOKING_MEMBERS : has
    PROFILES ||--o{ BOOKING_MEMBERS : joins
```

| Entity | Key fields | Owned by | Personal data |
|---|---|---|---|
| profiles | id (same as the auth user), display_name, onboarded_at, created_at | The student | Display name. The email stays in the auth system |
| rooms | id, name, building, capacity (1 to 12, host included), features, is_active | Library, via migrations and seed | None |
| courses | id, code (like `CS201`), title | Seeded | None |
| enrolments | user_id, course_id, created_at (up to 8 per student, self-declared) | The student | Course choices |
| bookings | id, room_id, user_id (host), course_id (required when open), starts_at, ends_at, is_open, note (140 characters), status (`confirmed` or `cancelled`), created_at | The host | The note |
| booking_members | booking_id, user_id, joined_at | The member | Membership |

Bookings are cancelled, never deleted by students, so history stays intact.

Added by the stack phase: ids are `uuid`, times are `timestamptz` (UTC), `capacity` is `smallint`, `features` is `text[]`. "No overlapping confirmed bookings on one pod" is an exclusion constraint on `(room_id, time range)` where `status = 'confirmed'`. The first migration follows this table.

## 5. Actions
| ID | Action | Kind | Signed in? | Who may call it | Stories |
|---|---|---|---|---|---|
| AC-01 | requestSignInLink | Write | No | Anyone; only student-domain addresses get an email | US-01 |
| AC-02 | GET /auth/confirm | Route | No | Whoever holds a valid link | US-01 |
| AC-03 | signOut | Write | Yes | The student | US-01 |
| AC-04 | saveProfile | Write | Yes | The student, own profile | US-02 |
| AC-05, AC-06 | joinCourse, leaveCourse | Write | Yes | The student, own enrolments | US-02 |
| AC-07 | getRoomGrid | Read | Yes | Any signed-in student; busy times only, no names | US-03 |
| AC-08 | createBooking | Write | Yes | Any onboarded student | US-04, US-06 |
| AC-09 | cancelBooking | Write | Yes | The host, before the start | US-05 |
| AC-10 | listMyBookings | Read | Yes | The student | US-05, US-07 |
| AC-11 | listOpenSessions | Read | Yes | Students enrolled on that course | US-07 |
| AC-12, AC-13 | joinSession, leaveSession | Write | Yes | Enrolled students, not the host; the member | US-07 |
| AC-14 | deleteAccount | Write | Yes | The student, own account | US-08 |
| AC-15 | GET /api/health | Route | No | Anyone (uptime monitor) | n/a |

Rule failures map to plain messages: slot taken, 2 upcoming bookings, outside the 7 day window, outside 08:00 to 22:00, pod not available, session full, not enrolled, joining your own session, more than 8 courses, wrong email domain. Error codes: `23P01` slot taken, `BK001` to `BK004` booking rules, `SS001` to `SS004` session rules, `EN001` course limit, `AU001` email domain, `42501` refused by access rules.

Added by the stack phase: writes are server actions, reads are server components, AC-02 and AC-15 are route handlers.

## 6. Edge cases
| Case | What the product does |
|---|---|
| Two students tap the same slot at the same moment | The database accepts the first and rejects the second, who sees "Someone just booked that slot" (ADR 0003) |
| A student double-taps Book, or opens two tabs to beat the 2-booking limit | The button disables on the first tap; the quota is checked under a per-student lock |
| Clocks change, or the phone is in another time zone | Slots are generated in campus time and every time is labelled "UK time" |
| The sign-in link is opened on another device, or is old | Works on another device; an old link says "That link has expired. Send a new one" |
| The host cancels an open session with members | Members see it in My bookings as "Cancelled by host" |
| A student deletes their account while hosting | Their bookings are deleted with it, which frees the pod |
| Someone writes something nasty in a note | Notes are 140 characters of plain text, visible only to the course. Reporting arrives in M2 |

## 7. Accessibility and copy
Accessibility: the grid is a table with row and column headers and arrow-key movement, contrast meets WCAG AA in light and dark, booked slots say "Booked" in text, the layout holds at 200% zoom and 360 pixels wide, and the booking sheet respects reduced motion. Times use the 24-hour clock.

Voice: friendly and short, like a helpful course mate, British English. Say what happened and what to do next, never blame the student, no jargon. Error: "Someone just booked that slot. Pick another time." Empty state: "No open sessions for CS201 yet. Book a pod and open it, and you'll be the first."

## 8. Assumptions to check
- [ ] Pods 1 to 4 hold 4 people and Pods 5 and 6 hold 6.
- [ ] Course pages show only the host's display name; members see each other once they join.
- [ ] A host cannot remove a member in v1.

## 9. Open questions
| Question | Owner | Decide by |
|---|---|---|
| Keep cancelled bookings forever, or delete after 12 months? | Project owner | M3 |
| Is a QR code on each pod door worth building for the library? | Project owner with the library contact | M2 planning |
