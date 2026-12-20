# 0003. Prevent double bookings with a Postgres exclusion constraint

Date: 2026-12-20 · Status: Accepted · Deciders: project owner

## Context
The PRD promises zero double bookings, ever. The obvious approach, "check if the slot is free, then insert", has a race: two requests can both run the check, both see a free slot, and both insert. In exam season, when a popular slot opens for many students at once, that is not rare. Postgres has a built-in tool for this: an exclusion constraint, like a unique constraint but for "no two rows clash", combining "same pod" with "time ranges overlap" (Supabase provides the `btree_gist` extension it needs).

## Options considered
| Option | Upside | Downside |
|---|---|---|
| Check then insert in app code | Easy to read | The race above |
| Serializable transaction with retries | Correct if perfect | Retry logic in every write path; easy to forget |
| Lock the pod row first | Simple to reason about | Every write path must remember the lock |
| One row per pod per slot | Plain unique constraint | Thousands of rows; awkward for 2-hour bookings |
| Exclusion constraint on (pod, time range) | Enforced for every writer, in one statement | Needs the extension; error `23P01` must be mapped to a friendly message |

## Decision
We will add this constraint to `public.bookings` in the first migration:

```sql
create extension if not exists btree_gist with schema extensions;

alter table public.bookings
  add constraint bookings_no_overlap
  exclude using gist (
    room_id with =,
    tstzrange(starts_at, ends_at, '[)') with &&
  )
  where (status = 'confirmed');
```

Each booking becomes a time range that includes its start and excludes its end, so 18:00 to 19:00 and 19:00 to 20:00 may sit side by side. Cancelled bookings are ignored, so cancelling frees the slot and keeps history. `createBooking` makes no "is it free?" query: it inserts and lets the database decide.

## Consequences
- Good: double bookings are impossible from any path, including the dashboard, a script or a direct API call. The index also makes "what is booked on this pod today?" fast.
- Good: a pgTAP test (task M0.4) inserts overlapping, back-to-back and cancelled-then-rebooked bookings, so nobody can remove the rule without a failing test.
- Follow-up: `src/lib/errors.ts` maps `23P01` to "Someone just booked that slot. Pick another time." Buffer time between bookings would change the range expression and need a new ADR.
