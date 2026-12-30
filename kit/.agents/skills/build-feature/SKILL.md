---
name: build-feature
description: Implements a feature completely, in small checked steps that follow the project's own style. Use when the user asks to add, build, implement or create something in code. For a phase of a plan use run-phase.
---

# Build a feature

0. **Is it a common need,** such as sign-in, upload, table or email? Then `ready-parts` first.
1. **Look in `docs/MAP.md`** if it exists: is there already a helper, component or address for this? Then **read** the files you will change, their callers, and the nearest similar feature. Note the naming, error handling and test style. For each technology you touch, follow its pack from `use-stack` and look up uncertain functions with `use-docs`. Read the matching guide in `.agents/skills/check-app/references/` (screen, API, database, security and others).
2. **Define done.** Write 3 to 6 things that must be true at the end, including at least one failure case.
3. **Core logic first**, as plain functions without UI or network, so they are easy to test.
4. **Test it now.** Add tests for normal use, an edge case and a failure. Run them. If it has rules, limits, saved data, permissions, money or network calls, use the `design-tests` skill to find the cases.
5. **Connect it** to the UI, API or command. Keep this layer thin.
6. **Run the real thing.** Use the feature the way a user would.
7. **Follow the effects.** Search for every other place that lists or depends on this: docs, menus, types, settings, help text, tests.
8. **Verify** with the `verify-work` skill, then report with `finish-and-report`.

Keep each step small enough that when something breaks you know which change did it. Do not leave half-connected code behind.
