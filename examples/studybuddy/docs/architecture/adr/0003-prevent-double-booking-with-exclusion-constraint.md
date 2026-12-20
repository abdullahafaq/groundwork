# 3. Prevent double bookings with a Postgres exclusion constraint

| Field     | Value              |
|-----------|--------------------|
| Date      | 2026-12-20         |
| Status    | Accepted           |
| Deciders  | Project owner      |

## Context

The PRD promises zero double bookings, ever. A double booking happens when two confirmed bookings for the same pod overlap in
time, for example Pod 3 from 18:00 to 20:00 and Pod 3 from 19:00 to 19:30.

The obvious approach is to check in app code: "select bookings for this pod that overlap; if none, insert". That has a race
condition. Two requests can both run the check, both see a free slot, and both insert. In exam season, when a popular slot opens
at the same moment for many students, this is not a rare edge case. Locking the whole table, or retrying in app code, adds
complexity that a beginner (or an AI assistant) can easily get subtly wrong.

Postgres has a built-in tool for exactly this: an **exclusion constraint**. It is like a unique constraint, but instead of "no
two rows have equal values" it says "no two rows have values that clash under these operators". With the `btree_gist` extension
(which Supabase provides), it can combine "same pod" (`=`) with "time ranges overlap" (`&&`).

## Options considered

| Option | Upside | Downside |
|---|---|---|
| Check then insert in app code | Easy to read | Race condition: two requests can both pass the check |
| Check then insert inside a transaction with `serializable` isolation, retry on failure | Correct if done perfectly | Retry logic in every write path; easy to forget; harder to test |
| Lock the pod row (`select ... for update`) before checking | Correct, simple to reason about | Every write path must remember to take the lock; a forgotten lock silently reintroduces the bug |
| Pre-create one row per pod per 30-minute slot and "claim" it | Uniqueness becomes a plain unique constraint | Thousands of rows to generate and maintain; awkward for 2-hour bookings and opening-hour changes |
| **Exclusion constraint on (pod, time range)** | Enforced by the database for every insert and update, whatever code path or tool writes it; one statement; fast thanks to its index | Needs the `btree_gist` extension; error code `23P01` must be mapped to a friendly message |

## Decision

We add this constraint to `public.bookings` in the first migration (shown here as a separate statement for readability; the
schema sketch in the design declares the same constraint inside `create table`):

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

How to read it:

- `room_id with =`: the rule only compares bookings for the same pod.
- `tstzrange(starts_at, ends_at, '[)')`: each booking becomes a time range that includes its start and excludes its end. So
  18:00 to 19:00 and 19:00 to 20:00 do **not** overlap, and back-to-back bookings are allowed.
- `with &&`: "overlaps". Two ranges that share any moment clash.
- `where (status = 'confirmed')`: cancelled bookings are ignored, so cancelling frees the slot without deleting history.

The constraint is part of the table definition in the [design](../../design/DESIGN.md#schema-sketch-becomes-the-first-migration).
`createBooking` makes no "is it free?" query of its own: it inserts and lets the database decide. `src/lib/errors.ts` maps error
`23P01` (exclusion violation) to "Someone just booked that slot. Pick another time.", and the grid refreshes.

## Consequences

- Double bookings are impossible from any path: the app, the Supabase dashboard, a script, or a direct API call.
- The constraint's GiST index also makes "what is booked on this pod today?" queries fast, which the grid needs.
- A pgTAP test in `supabase/tests/` inserts overlapping, back-to-back and cancelled-then-rebooked bookings and checks the
  outcome, so nobody can remove the constraint without a test failing (roadmap task M0.4).
- Future features that change booking times (for example "extend by 30 minutes") get the same protection for free, as long as
  they update the row rather than working around it.
- If bookings ever need "buffer time" between them (say, 10 minutes for cleaning), the range expression changes, which needs a
  new ADR.
