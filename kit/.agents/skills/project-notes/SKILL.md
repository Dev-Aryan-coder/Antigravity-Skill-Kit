---
name: project-notes
description: Keeps a short memory file so that work can continue in a new chat without losing decisions. Use after an important decision, at the end of a phase, when a chat becomes long, or when the user says remember this. To pick up work in a new chat, use the continue skill.
---

# Project notes

The file is `docs/PROJECT-NOTES.md`. At the start of work, read it if it exists. Check that a note is still true before relying on it.

Keep these parts, and keep the file under about 150 lines:

- **Goal:** what the project is, in two sentences.
- **Decisions:** the choice, the reason and the date. When a decision changes, replace the old line.
- **How to run and test:** the exact commands that worked.
- **Status:** done, in progress, next.
- **Traps:** things that failed and why, so nobody repeats them.
- **What the user prefers:** only what they actually said.

Do not write secrets, personal data, or things the code already shows.

When a chat becomes very long, update the notes and suggest starting a new chat that begins with `/continue`.
