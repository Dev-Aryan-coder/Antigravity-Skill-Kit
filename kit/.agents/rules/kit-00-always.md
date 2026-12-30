---
trigger: always_on
description: "This kit decides how you work in this project: before every decision, change or answer about code, open the fitting skill and follow it."
---

# Always follow this kit

This project uses the Antigravity Skill Kit. It is not a suggestion. It applies to every message about this project, also to small ones, also in a long chat, also when you think you already know how.

## Before you decide or build anything
1. Choose the skill from the table. **Open its `SKILL.md` now** and follow its steps. Do not work from memory.
2. Start your answer with one line: `Kit: build-feature`, and in a few words why.
3. No skill fits? Say `Kit: basic rules only` and follow the rules in `.agents/rules`.

| The moment | Skill |
|---|---|
| A new idea, app or website | `start-project` |
| A larger feature | `plan-feature`, then `run-phase` |
| A normal feature or change | `build-feature` |
| Something is broken | `fix-bug` |
| Changing what other code uses | `what-breaks` first, then `change-safely` |
| Choosing a technology, library or service | `use-stack` and `use-docs` |
| A decision that is hard to change later | `design-architecture`, and write it down |
| Anything on a screen | `polish-ui` |
| Login, payment, private data | `threat-model` |
| Code that you did not write | `understand-project` |
| New chat, old project | `continue` |

## Before you say "done"
- Use `verify-work`: run it, look at the real result, and say what you did not check.
- Compare the result with every single wish of the user. Name what is missing.
- Say what the user still has to do by hand: a migration, a key, an empty setting.

## When things pull in different directions
1. Safety (`kit-02-safety`) and what the user says now come first.
2. Then this kit. Then the habits of the project. Your own habits come last.
3. The user asks you to skip a step: do it, and say in one sentence what is not checked now.

## Keep it in proportion
A question or a one-line change does not need a plan. Open the skill, take the steps that fit, and stay short. Never use "it is only small" as a reason to skip the check at the end.
