---
name: finish-and-report
description: Ends a task properly with a final check, updated notes and a short honest report. Use when work is complete, before handing over, or when the user asks what was done or what is left.
---

# Finish and report

1. Compare the result with the user's original words. Is every part answered?
2. Run `verify-work` if it has not been run since the last change.
3. Clean up: temporary files you created, servers you started, debug output.
4. Update the docs that the change made wrong, and the project notes (see `project-notes`).
5. Report in this order, leaving out empty parts:
   - The result, in one or two sentences.
   - What the user should do now, as exact steps.
   - What was checked, with real numbers.
   - Problems, limits, and anything not checked.
6. If a commit, push or decision is needed, end with that one question. Do not commit or push without a yes.
