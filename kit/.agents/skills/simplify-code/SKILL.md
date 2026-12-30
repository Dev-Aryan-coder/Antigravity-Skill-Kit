---
name: simplify-code
description: Makes working code shorter and clearer without changing what it does, by removing repetition, needless layers, dead code and slow detours. Use after a feature works, when code feels messy, or when the user asks to clean up or refactor.
---

# Make code simpler

Only for code that works. For wrong results use `fix-bug`. For large restructuring use `change-safely`.

1. **Limits.** Normally only the files of the current change. Ask before touching others.
2. **Safety.** Run the tests now. If none reaches this code, write one that describes today's behaviour.
3. **Look for,** in this order:
   - the same logic already exists in the project, the framework or the standard library
   - code that nobody uses (search also in text, settings and templates before you remove it)
   - a layer, option or interface with only one use
   - copies that must always change together
   - deep nesting that an early return removes
   - names that hide the meaning, and comments that only repeat the code
   - work in a loop that could be done once, one query per row, everything loaded for one value
4. **Leave alone:** two pieces that look alike but change for different reasons, strange-looking code with a reason (read the history first), public names, formatting of unrelated lines.
5. **One kind of change at a time.** Run the tests after each.
6. **Compare.** Same results, same errors, same order, same messages. If something changes on purpose, it does not belong here.

Report in a small table: what, why simpler, lines before and after, how checked. If nothing is worth changing, say so. Fewer lines are not the goal. Understanding faster is.
