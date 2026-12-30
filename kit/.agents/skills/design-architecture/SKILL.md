---
name: design-architecture
description: Designs the structure of a system, compares real alternatives with numbers and records the decision. Use for large or high-level projects, many users, several services or teams, or when the user asks for architecture, system design, scaling or which structure is best.
---

# Design an architecture

Read chapter 03 of the `field-guide` skill, chapter 13 for large systems, and the chapters of the areas involved.

1. **What drives the design?** Pick the 3 most important qualities, in order (for example correct money, then availability, then speed). Not everything can be first.
2. **Numbers.** Calculate from users and actions: requests per second on average and at peak, data per day and per year, largest files, live connections, AI calls, rough cost. Show the calculation. Mark guesses.
3. **Draw the borders** along the business: what changes together stays together. Each part owns its data.
4. **Start with one program** with clear modules and one relational database. Move away from this only when a number or a team reason from step 1 or 2 demands it.
5. **Compare 2 or 3 complete designs** in a table: meets the qualities, cost, skills needed, work to run it, what breaks first, how hard to change later. Recommend one.
6. **Go through the hard moments** for the chosen design: a part is down, slow, or answers twice; two changes at once; ten times the load; a wrong release; a lost server; a leaked key; an outside service that ends.
7. **Describe** it with the template `.agents/skills/field-guide/templates/ARCHITECTURE.md`: context, parts, one important flow step by step, data and owner, roles, failure table, limits.
8. **Record** each decision that is hard to undo with `.agents/skills/field-guide/templates/DECISION.md`.
9. **Signals for change:** write at which measured point the next step is needed, and what that step is. Do not build it now.

Prove the riskiest part with a small test before the plan depends on it. Every technology in the design must answer a need. If you cannot name the need, remove it.
