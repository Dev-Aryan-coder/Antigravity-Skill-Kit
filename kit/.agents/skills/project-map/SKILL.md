---
name: project-map
description: Makes and uses docs/MAP.md, a map of all parts, pages, API addresses, tables and shared files. Use at the start of work in a medium or large project, before writing a new helper or component, and after adding pages, addresses or tables.
---

# Project map

A large project does not fit into one chat. The map tells you where things are, so you do not search everything or write the same helper twice.

**Make it or refresh it** (a few seconds, changes only `docs/MAP.md`):

```
node .agents/kit-tools/map.cjs
```

If the product has several folders, set them up first with the `connect-projects` skill.

## Use it
1. Read `docs/MAP.md` before searching. Then open the real files. The map shows where, not how.
2. Before you write a helper, component, address or table, look under "Shared files", "API" and "Tables". If something close exists, use or extend it.
3. Put new files where files of the same kind already are.

## Write the notes
The script cannot know the meaning. On the first run, fill the "Notes" part between the two marks, at most 25 lines:
- What the product does, in two sentences, and the most important journey through the files.
- How each part is started.
- Dangerous places: money, permissions, code without tests, old workarounds.

Write only what you read in the code. These notes stay when the map is made again.

## Keep it true
Make the map again at the end of every phase, and when a file from the map is missing. If the tool does not see addresses that exist (unusual framework, addresses built while the program runs), write them in the notes and tell the user. If Node.js is missing, write a short map by hand with the same parts.
