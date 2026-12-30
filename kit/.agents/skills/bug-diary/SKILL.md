---
name: bug-diary
description: Keeps docs/BUGS.md, a short diary of bugs with cause and lesson, so the same mistake does not come back. Use after fixing a bug that took time or could return, before working on an area that had bugs, and when a bug looks familiar.
---

# Bug diary

## Before work and before a repair
If `docs/BUGS.md` exists, search it for the area, file name and error text. A known cause saves an hour. But check it, because the same symptom can have a new cause.

## After a repair
Write an entry when the bug took more than a few minutes, reached a user, or could happen in another place. Not for typing mistakes. Newest at the top:

```
## 2026-05-14  Orders are saved twice
- **Seen:** two equal orders when the button is pressed quickly
- **Cause:** the server had no protection against the same request twice
- **Repair:** unique request number, src/orders/service.ts
- **Test:** orders.test.ts "same request twice creates one order"
- **Also checked:** payments had the same mistake, repaired. Invoices are fine
- **Lesson:** every address that creates something needs a request number
- **Kind:** happens twice
```

Kinds: empty value, happens twice, order of events, permission, wrong assumption about a library, time and date, old data, settings, screen size, other.

## Learn from it
- **The same kind three times:** the diary is not enough. Suggest a protection that works without memory: a type, a database rule, a lint rule, a test helper, or one line in `docs/STACK.md` under "Traps" or in `.agents/rules/`.
- At the end of a large phase read all kinds once and tell the user the most frequent one.
- Keep it under about 200 lines. Shorten old entries to date, cause and lesson.

No secrets, no names of customers, no private data. Write what happened, not who did it.
