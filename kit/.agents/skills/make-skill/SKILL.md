---
name: make-skill
description: Writes a new skill, rule or agent for Antigravity, so a repeated task is done the same good way every time. Use when the user explains the same thing twice, wants an own command, or asks to extend this kit.
---

# Make a skill

## Is it a skill?
| Need | Make |
|---|---|
| Steps for a repeated task | Skill in `.agents/skills/<name>/SKILL.md` |
| Must be true in every chat | Rule in `.agents/rules/`, very short, because it uses room in each chat |
| Only for some files | Rule with `trigger: glob` |
| Exact work that needs no thinking | A small script that a skill starts |
| Fresh eyes without changing code | Agent in `.agents/agents/` |
| Facts of this project | `docs/PROJECT-NOTES.md` or `docs/STACK.md`, not a skill |

## Write it
1. Take a **real** case that went well or badly. What did the AI not know? Write only that. It already knows general things.
2. Name in small letters with hyphens. The folder has the same name.
3. The description decides whether the skill is found. First what it does, then "Use when ..." with the words that the user really says. No colon followed by a space, because that breaks the file head.
   ```
   ---
   name: weekly-report
   description: Writes the weekly report from the git history and open tasks. Use when the user asks for the weekly report, a status mail or what was done this week.
   ---
   ```
4. Body: order of steps, decisions, limits, how to check, what to report. Give the reason for unusual rules, then the AI also handles new cases correctly. Under about 150 lines.
5. Long knowledge goes into `references/`, one file per topic. Say in the skill when to open which.
6. No secrets, no personal data, no paths of only one computer.

## Try it
1. New chat, normal sentence without the skill name: is it found?
2. Three cases: normal, difficult, and one where it should **not** start.
3. Compare the result with and without the skill. If there is no difference, delete it.
4. Improve the place that was misunderstood. Do not simply add more capital letters.

A skill from the internet can contain harmful orders or scripts. Read every file before you install it, and tell the user what it does.
