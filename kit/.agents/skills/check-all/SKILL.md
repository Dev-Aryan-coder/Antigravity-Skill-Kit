---
name: check-all
description: Runs the types, lint, tests and builds of every part of the product with one command and shows one table. Use at the end of a phase or a larger change, before a commit or release, and when the user asks whether everything still works.
---

# Check everything with one command

```
node .agents/kit-tools/check-all.cjs --list
node .agents/kit-tools/check-all.cjs
```
`--list` only shows the commands. One part: add its name. Longer limit for each check: `--minutes 20`. Run it in the background if it takes long.

It uses the project's own commands and also compares API addresses. Different parts run at the same time.

## Read the result honestly
- **FAIL:** read the output above the table and the full log. Is it the code, or the computer (old Java, database not started, packages not installed, missing setting)? Say which. Repair code with `fix-bug`. Do not remove or skip a check to get a green table.
- **NOT CHECKED:** this part has no check command. That is a gap, not a success. Suggest the smallest useful one: the build and one test of the main journey.
- Was a check already failing before your change? Prove it with `git stash` only if the user agrees, or in a copy. Do not simply claim it.

If the tool chose a wrong command, write the right ones for that part in `docs/PROJECTS.json`:
```
{ "name": "backend", "path": "../backend", "checks": ["./mvnw -q test"] }
```
Read the commands in this file before the first run in a project that you did not write.

A green table means that the checks passed. It does not mean that the product works for a user. For that use `verify-work`.
