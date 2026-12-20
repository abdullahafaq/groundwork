# StudyBuddy: product requirements

Status: Approved · Owner: project owner (solo student developer) · Updated: 2026-12-20

## 1. Summary
StudyBuddy lets students at one university book a library group study pod in under a minute and, if they want company, open that booking to other students on the same course. v1 is a web app for one pilot: six library pods and four first and second-year courses. Done means a student can sign in with a university email, book or cancel a pod, and join a course mate's open session, with no double bookings, ever.

## 2. Problem
The library has six bookable group pods and no booking system. In exam season they are taken by 09:30, then sit half empty because one person "holds" a pod for friends who never arrive. Students who want to revise with someone from their course have no good way to find each other: course group chats are huge and noisy.

Aisha walks to the library three evenings in a row and finds every pod occupied, twice by one person with a laptop. On the fourth evening she revises alone while two course mates do the same two floors down.

**How people cope today:** walk in and hope; leave bags on tables (against library rules); post in course WhatsApp groups where messages get buried; or revise at home alone.

## 3. Who it is for
**Aisha**, a second-year Computer Science student who plans her week on Sunday evening. Goal: a guaranteed quiet pod for two-hour blocks, and one or two people from CS201 to work through past papers with. Frustration today: a 25-minute bus ride to find nowhere to sit. Secondary: **Tom**, a first-year who knows nobody and wants a low-pressure way to study alongside people on his course.

## 4. Success
| Goal | Metric | Target | How we measure it |
|---|---|---|---|
| Students use it | Weekly active bookers | 80 by week 4 of the pilot | SQL query on bookings, weekly |
| It brings people together | Bookings opened to course mates, and share that get a joiner | 25% opened, 40% of those joined | SQL query, weekly |
| Booking is quick | Time from rooms page to confirmed booking | Median under 60 seconds | Hallway test with 5 students at M1 exit |
| Booking is trustworthy | Double bookings | 0, ever | Database rule (ADR 0003), checked in tests |

## 5. User stories
| ID | Story | Priority | Acceptance criteria |
|---|---|---|---|
| US-01 | As a student, I want to sign in with my university email and no password, so that I have nothing new to remember. | Must | Given a `@student.example.ac.uk` address, when I request a link, then the emailed link signs me in, even on another device. Other domains are refused with a clear message. |
| US-02 | As a new student, I want to set a display name and pick my courses, so that course mates can find my sessions. | Must | I cannot reach the rooms page until I have a name (2 to 40 characters) and at least one course. Up to 8 courses. |
| US-03 | As a student, I want to see which pods are free on a day, so that I can pick a time. | Must | A grid shows every active pod from 08:00 to 22:00 in 30-minute slots for today and the next 7 days. Taken slots say "Booked" in text. |
| US-04 | As a student, I want to book a free pod for 30 minutes to 2 hours, up to 7 days ahead, so that I have a guaranteed place. | Must | At most 3 taps from the grid. If someone books the slot a moment before me I see "Someone just booked that slot". I hold at most 2 upcoming bookings. |
| US-05 | As a student, I want to see and cancel my bookings, so that I can free a pod when plans change. | Must | "My bookings" lists upcoming bookings soonest first. Cancelling asks once, then frees the slot immediately. |
| US-06 | As a student, I want to open my booking to students on one of my courses, so that others can join me. | Must | When booking I can tick "Open to course mates", choose one of my courses and add a note up to 140 characters. |
| US-07 | As a student, I want to see open sessions for my courses and join or leave one. | Must | Each course page lists upcoming open sessions with time, pod, host, note and seats left. Joining a full session fails politely. |
| US-08 | As a student, I want to delete my account, so that my data is gone when I stop using StudyBuddy. | Must | After typing DELETE, my profile, enrolments, bookings and memberships are removed and I am signed out. |
| US-09 | As a student, I want unused bookings released, so that pods are not held by no-shows. | Should | No check-in 15 minutes after the start cancels the booking. |
| US-10 | As a student, I want a reminder an hour before, so that I do not forget. | Should | One email per booking, 60 minutes before, with a cancel link. |
| US-11 | As a student, I want to report a note or a user, so that abuse gets handled. | Should | A "Report" link on every open session records the report. |
| US-12 | As a student, I want to add a booking to my calendar. | Could | An `.ics` download for the booking. |
| US-13 | As a student, I want to filter pods by features. | Could | Filter chips hide pods without the chosen features. |
| US-14 | Chat between students. | Won't | Not in v1. |
| US-15 | Weekly recurring bookings. | Won't | Not in v1. The easiest way to hoard pods. |

## 6. Scope
**In v1:** sign in with a university email link, display name and up to 8 courses, the pod grid and booking (30 minutes to 2 hours, 7 days ahead, 2 upcoming), cancel, open sessions with join and leave, account deletion. Sized for four to five weeks at 12 hours a week.

**Not in v1:**
- Chat or messaging (US-14), recurring bookings (US-15).
- More than one university, or rooms outside the six pilot pods.
- An admin dashboard: pods and courses are managed with SQL and seed files.
- Timetable or official room-system integration, native apps, payments, public profiles, ratings.
- Verifying that a student is really enrolled on a course (no API exists).

**Later:** check-in and auto-release (US-09), reminders (US-10), reporting (US-11) in M2; calendar export, feature filters, a waitlist, other buildings and universities.

## 7. Constraints
| | |
|---|---|
| Time | About 12 hours a week, evenings plus a Sunday afternoon |
| Deadline | Pilot starts Monday 8 March 2027, before summer exams |
| Budget | 0 a month while building, up to 30 pounds a month once students use it |
| Skills and team | One developer who knows JavaScript and basic React, new to TypeScript, SQL and deployment. One library contact controls the pods |
| Platform, legal | Mobile-first web app in current Chrome, Safari and Firefox. UK students' personal data, so UK GDPR applies. The library must agree to the booking rules |

## 8. Risks
| Risk | L / I | Mitigation |
|---|---|---|
| The library keeps letting people walk into pods | M / H | Agree the pilot rules with the library before M1 ends; a QR code on each door shows the day's bookings |
| Students do not open sessions, so "find people" never happens | M / M | One tick when booking; measure weekly; interview 5 students at M1 exit |
| Magic link emails land in spam | M / H | Verified sending domain with SPF, DKIM and DMARC; test with real student inboxes in M0 |
| Slot hoarding moves online | H / M | Hard limits: 2 bookings, 2 hours, 7 days; auto-release in M2 |
| Scope creep delays the pilot | H / M | The "Not in v1" list; new ideas go to "Later" |
| One developer runs out of time near coursework deadlines | M / H | Small tasks; M2 can slip without hurting the pilot |

## 9. Assumptions to check
- [ ] One university whose student emails all end in `@student.example.ac.uk` (placeholder domain).
- [ ] The library gives StudyBuddy control of six pods for the pilot and stops other ways of reserving them.
- [ ] Pods open 08:00 to 22:00 daily, UK time, with the booking limits above.
- [ ] The four pilot courses are CS102, CS201, EC101 and MA110 (placeholders).
- [ ] Students are happy for course mates to see their display name, and nothing else.

## 10. Open questions
| Question | Owner | Decide by |
|---|---|---|
| Who handles reports and misbehaving accounts during the pilot? | Project owner with the library contact | End of M1 |
| Does the university require a data protection review for a student-run pilot? | Project owner | Before M3 launch |
| Should a host be able to remove someone from their session? | Project owner | M2 planning |
