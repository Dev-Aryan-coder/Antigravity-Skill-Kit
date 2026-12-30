---
name: find-gaps
description: Compares the plan and everything the user asked for with what really exists, and lists what is missing, half done or never tested. Use when the user asks what is remaining, is it complete, did we forget something, or before a demo or release.
---

# Find gaps

Never answer from memory or from ticked boxes. Look at the real code and run it.

1. **Collect the promises** from `docs/PLAN.md`, the README, the texts on the website or in the app, and what the user asked for in this chat. Every one becomes a line.
2. **Follow each promise** through: screen -> logic -> data -> error case -> test. Open the files.
3. **Mark it:**

| Mark | Meaning |
|---|---|
| Done | Exists and you saw it work, or a test proves it |
| Not proven | The code exists, but nobody checked it |
| Half | Some steps are missing. Say which |
| Missing | Nothing exists |
| Left out | Decided on purpose. Say where that is written |

4. **Look for the other direction too:** buttons that do nothing, links to missing pages, settings nobody reads, endpoints without permission checks, `TODO`, invented data, unused code, and texts that promise something that is not there.
5. **Walk the main journey** as a new user with empty data. Write down every place where you must know something that the screen does not tell you.
6. **Look for unplanned needs** with `.agents/skills/start-project/references/hidden-needs.md`.
7. **Report:** a table with ID, promise, mark, proof or gap. Then the gaps ordered by harm: loses data or money or privacy, stops the main journey, confuses, nice to have. Suggest which phase each belongs to. Give counts, not a guessed percentage.

Do not fix anything in this skill unless the user asked for it.
