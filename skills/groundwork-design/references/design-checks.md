# Design checks

## Mermaid that renders

- Plain node labels. Wrap a label in double quotes if it has parentheses or punctuation.
- `erDiagram` attributes are written `type name`, one per line. Include `id` and `created_at` on every entity.
- Keep one flow per diagram and under about 10 nodes.

## Edge cases to consider

Decide a behaviour for each that applies:
- two people acting on the same thing at once
- double submission (a double click)
- empty input and very long input
- deleting something other records depend on
- time zones
- slow or no network
- a third-party service being down
- a user who is removed or banned

## Accessibility baseline

Keyboard reaches every action. Text contrast meets WCAG AA (4.5:1). Every image and icon button has a text label. Forms have visible labels and errors say how to fix the problem. Nothing relies on colour alone. Layout holds at 200% zoom and on a small phone. Motion respects reduced-motion settings.

## Copy and tone

Offer three voices that fit the persona, recommended first. Rules to write down: say what happened and what to do next, never blame the user, no jargon. Include one example error and one example empty state.
