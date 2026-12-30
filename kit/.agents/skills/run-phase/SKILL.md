---
name: run-phase
description: Carries out one phase of the plan completely, from the start check to the proof that it is done. Use when the user says start phase, next phase, continue the plan, or build the next part.
---

# Run a phase

## 1. Start gate
- Read `docs/PLAN.md` and `docs/PROJECT-NOTES.md`. If there is no plan, use `start-project` (new project) or `plan-feature` (existing project).
- Is the phase before really done? Run its tests. If something is broken, repair that first and tell the user.
- In a medium or large project, read `docs/MAP.md` first (`project-map`), and use `what-breaks` for shared code, an API or a table that this phase changes.
- Search `docs/BUGS.md` for this area, if it exists.
- Read the code this phase touches. If the plan does not match the real code, correct the plan and say so.

## 2. Think before building
- Repeat the goal in one sentence and list the R and N numbers it covers.
- Open the guides that match this phase in the `check-app` skill (`.agents/skills/check-app/references/`). Read the part "Decide first" and answer it for this phase.
- Use `design-tests` for the important rules. Write the expected results now.
- Write the task list. Order: data, then logic, then connection, then screen, then error cases.

## 3. Build
Use `build-feature` for each task. After every task the project must still start and the tests must pass. Do not build things from later phases, but do not choose something now that blocks them.

If the same problem stops you twice, use `fix-bug`. If a decision is really the user's, ask one question and continue with the parts that do not depend on it.

## 4. Done gate
All of these, by running and not by reading:
- [ ] Every "done when" line works.
- [ ] Every R and N of this phase has proof: a test, or something you did and saw.
- [ ] The error cases under "must handle" were tried.
- [ ] All older tests pass and the production build works. With several parts, use `check-all`.
- [ ] The main journey from the start still works.
- [ ] `git diff` was read: no secrets, debug output, unfinished parts or unrelated changes.

If a line fails, the phase is not done. Fix it, or tell the user clearly and leave the box open.

## 5. Close
- In the plan: tick the boxes, set the status of each R and N, and fill in "Result" with what was checked and what surprised you.
- Move leftovers to a named later phase. Nothing may disappear.
- Look at the remaining phases. Does something learned here change them?
- Make the map again if pages, addresses, tables or files were added. Update the notes. Report with `finish-and-report`, name the next phase, and stop. Do not start the next phase unless the user asked for several.
