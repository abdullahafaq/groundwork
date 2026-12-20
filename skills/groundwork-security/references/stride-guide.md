# STRIDE guide

For each part of the app and each core flow, ask six questions.

| | Threat | Ask | Example |
|---|---|---|---|
| S | Spoofing | Can someone pretend to be someone else? | Logging in as another user, faking a webhook |
| T | Tampering | Can someone change data they should not? | Editing another user's booking by changing an id |
| R | Repudiation | Could someone act and we cannot prove who? | A booking is deleted and nothing records who did it |
| I | Information disclosure | Can someone see data they should not? | An API route returns every user's email |
| D | Denial of service | Can someone break it or run up the bill? | A script calls the AI endpoint 50,000 times overnight |
| E | Elevation of privilege | Can someone gain powers they should not have? | A user sets "role": "admin" in a profile update |

## Risk

Likelihood and impact are Low, Medium or High.

| Likelihood \ Impact | Low | Medium | High |
|---|---|---|---|
| High | Medium | High | High |
| Medium | Low | Medium | High |
| Low | Low | Low | Medium |

## Worked rows (a recipe app on Supabase)

| ID | STRIDE | Threat | L | I | Risk | Mitigation | Baseline |
|---|---|---|---|---|---|---|---|
| THR-01 | I | A visitor reads private recipes by querying the table directly | H | M | High | RLS on recipes: select only if public or owner | SB-10 (VP005) |
| THR-02 | T | A user edits someone else's recipe by changing the id | M | M | Medium | RLS update policy `auth.uid() = owner_id` | SB-10, SB-13 |
| THR-03 | D | A bot spams "generate recipe" and runs up the AI bill | H | H | High | 20 per user per day, `max_tokens` 800, provider limit of 20 | SB-21, SB-23 |
| THR-04 | I | The AI key ends up in the browser bundle | M | H | High | Key only in server env, model called from a server route | SB-01, SB-22 (VP001, VP004) |

"Be careful" is not a mitigation. Every row names a control and an id.

## RLS example (Supabase)

```sql
alter table public.bookings enable row level security;
create policy "read own bookings" on public.bookings
  for select using (auth.uid() = user_id);
create policy "create own bookings" on public.bookings
  for insert with check (auth.uid() = user_id);
```

Without RLS the anon key in the browser can read and write the whole table.

## Spend arithmetic

Worst case per month = requests per user per day x 30 x users x cost per request. Show the sum next to the limit.
