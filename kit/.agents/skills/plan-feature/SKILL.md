---
name: plan-feature
description: Plans a large feature or change in a project that already exists, with phases, before any code is written. Use when the user asks for a plan, phases or a design for something new in existing code. For a new project use start-project.
---

# Plan a feature

1. **Goal.** Write in one or two sentences who uses this and what they can do when it is finished.
2. **Look around.** Read the README, the main config files, the folder structure and the code closest to this feature. List what can be reused.
3. **Check the risky part first.** Find the one assumption that would break the whole plan (for example, "the editor lets us read the chat"). Prove it with a tiny test before planning on top of it.
5. **Choose.** If there are real alternatives, compare two or three in a small table and recommend one, with the reason.
6. **Split into phases** as described in `.agents/skills/start-project/references/phases.md`. Every number belongs to a phase.
7. **For each phase write:** what is built, which files, how it is checked (including what must never happen), and what is left out on purpose.
8. **Save it** in `docs/PLAN.md` (or the project's own plan file) with checkboxes. Tick a box only after the check has passed.

Show the user the plan in simple words. Ask for a yes only if a decision is really theirs. Then use `run-phase` for phase 1.
