---
name: verify-work
description: Checks that finished work really works by running it and looking at the result. Use before saying a task is done, fixed or ready, and whenever the user asks to test or check something.
---

# Verify the work

Find the project's own commands in `package.json`, `pom.xml`, `pyproject.toml`, `Makefile` or the README. Do not invent them.

1. **Types and lint**, when the project has them.
2. **Tests.** Run all of them, not only the new ones. Compare failures with the state before your change.
3. **Build** the real production build.
4. **Use it like a user.**

| Kind of work | What to do |
|---|---|
| Website or UI | Open it in the browser. Click through it, check the console and network for errors, try 360, 768, 1024 and 1440 px, and look at a screenshot. |
| API | Start the server. Send a good request, a bad one and one without permission. Check the status code and the body. |
| Command-line tool | Run it in a temporary folder with good and bad input. |
| Extension or desktop app | Load it in the real program with a clean, temporary profile. |
| Document, slides or PDF | Turn it into images and look at every page for cut-off text, overlaps and wrong facts. |
| Data or script | Run it on a copy. Count the rows before and after, and check a few by hand. |

5. **Try to break it:** empty, very long, special characters, twice in a row, no internet. For a deeper search, use the `design-tests` skill.
6. **Read your own change** with `git diff`. Remove debug output and unrelated edits. Look for secrets.

Report each check as passed, failed or not run. "Not run" needs a reason. Never report a check you did not do.
