---
name: continue
description: Picks up the work in a new chat. Reads the plan, map, notes and git changes and says in five lines where the project stands and what comes next. Use when the user says continue, resume, where did we stop, or starts a new chat in an existing project.
---

# Continue where we stopped

Do not start building. First find out what is true. Read only what exists, and only the needed parts:

1. `docs/PROJECT-NOTES.md`: state, decisions, traps.
2. `docs/PLAN.md`: the phase that is in progress or next. Not every phase in detail.
3. `docs/MAP.md`: parts, notes and the area of the next step. If it is missing or old in a medium or large project, make it with `project-map`.
4. `docs/BUGS.md`: only the newest entries and those of the next area.
5. In every part from `docs/PROJECTS.json`, or here: `git status --short`, `git log --oneline -8`, and `git diff --stat`. If you cannot run commands, skip this point and say so. Never open files inside `.git`.

**Compare them.** Notes can be old, code cannot. Unfinished changes that nobody mentions, a phase marked done without its files, or a test that fails: tell the user. Never throw away changes that you find. They may be the user's.

If the last work is unclear, run the quick tests of that area. Do not run everything.

## Answer in five lines
1. **Project:** what it is.
2. **Done:** the last finished thing, and how you know.
3. **Open:** unfinished changes or problems, with file names.
4. **Next:** one step, with its phase.
5. **Question:** only if you cannot go on without the user. Otherwise say what you recommend.

If the user already said what to do ("continue with phase 3"), give the five lines and go on with `run-phase`. If they only asked where you are, stop here.

If there are no documents at all, use `understand-project`, then create the notes with `project-notes`.
