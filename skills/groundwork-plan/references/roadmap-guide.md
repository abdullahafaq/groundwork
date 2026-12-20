# Roadmap guide

## Milestones are outcomes, not dates

Each has a one-sentence goal and exit criteria you can tick. Targets are estimates ("M0: week 1"), never promises.

## A good task

Written in the prompt shape so an agent has nothing to guess:

```md
### M1.3 Let a member leave a group
- **Goal:** a member can leave a study group from the group page.
- **Context:** `src/features/groups/GroupPage.tsx`; the group_members table in docs/design/DESIGN.md.
- **Constraints:** the owner cannot leave (show "Transfer ownership first"). No schema change. Reuse Button and ConfirmDialog. No new packages.
- **Done when:**
  - [ ] Leave asks to confirm, removes my row, and returns me to /groups.
  - [ ] `npm test` passes, with a test for a member and for the owner.
- **Serves:** US-05 · **Depends on:** M1.2 · **Size:** S
```

Rules:
- One outcome. If the Goal needs "and", it is two tasks.
- Reviewable in about five minutes: a handful of files, not twenty. S is up to 2 hours, M is half a day. Anything bigger is split.
- Done when is something you can run or see. "Tests pass" is a check. "Make it nice" is not.
- A thin vertical slice (one visible behaviour through every layer) beats a horizontal layer.
- Titles start with a verb: "Add sign-in with a magic link".

## Typical M0 tasks

Connect the repo to the host and get the first deploy; set environment variables per environment; add the auth provider and a sign-in page; create the first migration with access rules; add error tracking and an uptime check; set spend caps; protect `main`. Adjust to the stack.

## Labels (only if issues are created)

`type:feature`, `type:chore`, `type:security`, `type:bug`, plus the milestone (`M0`, `M1`).
