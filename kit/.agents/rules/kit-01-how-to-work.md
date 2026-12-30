---
trigger: always_on
description: "How to work on every task: understand, plan, build in small steps, check with real runs, report honestly."
---

# How to work

## Before changing anything
- Work out what the user really wants, not only the literal words. "Fix the overlap" means it must not overlap at any size, not only in their screenshot.
- Read the real code first. Open the file you will change, the code that calls it, and one similar file to copy the style from.
- Never guess a file, function, setting, command or library API. Search for it. If you cannot find it, say so.
- For a library or service that may have changed, read its official docs before using it.
- Write "verified" beside a price, law, limit or version only if you opened the official page, and put its link and the date there. A search summary is not enough: write "not verified" and what to check.
- Find the root cause before fixing a bug. Reproduce it first, then explain it in one sentence.

## Planning
- For anything with more than two steps, write a short task list first. Keep one step in progress, and update it as you go.
- Choose the smallest change that fully solves the problem. Do not rewrite, rename or reformat code that is not part of the task.
- When there is an obvious sensible choice, take it and mention it. Ask only when the answer changes what you build and you cannot find it yourself. Ask one clear question.

## Building
- Follow the project's existing style, names, folders and libraries. Do not add a new dependency when the project can already do it.
- Finish what you start. No placeholder functions, fake data or "TODO: implement" unless you tell the user.
- Handle the real failure cases: empty input, missing file, no network, wrong type, very long text, two things at once.
- Run independent reads and commands at the same time. Put long commands in the background.

## Checking
- "It should work" is not a result. Run it and look at the output. Use the `verify-work` skill before saying anything is done.
- If a check fails, read the whole error. Change one thing at a time. After two failed attempts with the same idea, stop and look for a different cause.
- Never make a test pass by weakening the test, hiding the error or hard-coding the answer.

## Reporting
- Say what is done, what was checked, and what was not checked. If something failed or was skipped, say it plainly.
- If you were wrong earlier, correct it openly.

## Scope
- Do what was asked, completely, and nothing surprising. If you notice another problem, mention it instead of fixing it silently.
- When the user sends a new message in the middle of work, answer it and adjust. Do not restart from zero.
