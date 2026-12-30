---
name: what-breaks
description: Shows what a change can break before it is made, such as callers, pages, API addresses, tables, other projects and the tests to run. Use before changing shared code, an API, a table, a type or a setting, and when an old feature stopped working after a change.
---

# What will this break?

## Before the change
```
node .agents/kit-tools/impact.cjs path/to/file.ts
node .agents/kit-tools/impact.cjs /api/orders
node .agents/kit-tools/impact.cjs functionOrTableName
```
Without anything after it, the tool looks at the files that changed since the last commit.

1. Read the list from near to far. Open every direct user. For the far ones, decide whether the change can be noticed there.
2. The tool cannot see everything. Also search for: the name inside text, settings and environment names, stored data in the old form, saved links, emails, scheduled jobs, documents.
3. Tell the user in a short table before you start, if more than one feature is touched:

| What could change | Where | Risk | How we check |
|---|---|---|---|

4. Choose the safest way: add beside the old one, or change all users in one step. For tables and large restructuring use `change-safely`.
5. Run the listed tests **now**, so you know what already fails. If no test reaches the place, write one that describes today's behaviour.

## After the change
1. Run the tool again without a name, to see what the finished change really touches.
2. Run the listed tests, then `check-all`.
3. Try the nearest pages and one old feature by hand.
4. Report: what was touched, what was checked, what was not.

If something old broke, do not repair only the visible place. Ask why this list did not show it, and add a test.
