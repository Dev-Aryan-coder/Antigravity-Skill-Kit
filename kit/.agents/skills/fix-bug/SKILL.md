---
name: fix-bug
description: Finds the real cause of a bug, fixes it and proves the fix. Use when something is broken, shows an error, looks wrong, behaves differently than expected, or a test fails.
---

# Fix a bug

Known bug? Search `docs/BUGS.md` first (`bug-diary`).

1. **Reproduce it.** Use the same input, screen size or steps as the user. Write down what you see. If you cannot reproduce it, say so and collect more facts. Do not guess a fix.
2. **Read the full error or measure the problem.** For a screen problem, measure it (for example, how many pixels overlap and at which widths).
3. **Find the cause.** Follow the data backwards from the wrong result. Check what changed recently with `git log` and `git diff`. Keep going until you can say: "This happens because ...".
4. **Test the cause.** Predict something that must be true if you are right, and check it.
5. **Fix the cause, not the symptom**, with the smallest clear change. Look for the same mistake in other places.
6. **Prove it.** Run the same reproduction on the old and new version: the old one fails, the new one passes. Add a test when the project has tests. Then ask which similar case could also fail (see `design-tests`).
7. **Check the neighbours.** Run the other tests, and try the screens or cases near the change.

Tell the user: what was wrong, why, what you changed, and how you checked it.

If two fixes based on the same idea fail, undo them and question the idea. For a hard one, let the `kit-debugger` agent look with fresh eyes. Tell it the symptoms and what was tried, not your theory.

If the bug took time or could return, write it down with `bug-diary`.
