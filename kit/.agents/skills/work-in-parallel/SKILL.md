---
name: work-in-parallel
description: Splits a large task between several agents that work at the same time, then joins and checks the result. Use when the user asks for a swarm, a team, several agents or faster work on something large with independent parts.
---

# Work in parallel

Parallel work costs more and can create conflicts. Use it only when at least two large parts do not need each other's result.

1. **Do the shared part first, alone:** plan, names, folder structure, data shapes, API agreement, style. Without this, every agent invents its own.
2. **Split by files, not by ideas.** One owner for each file. Two agents never write the same file.
3. **Write each order completely,** because an agent may not know this conversation: goal, exact files, what to read first, agreement to follow, what not to touch, how to check, and the form of the short report.
4. **Choose the team.** At most three at the same time. More agents mean more joining work.

| Task | Team, in this order |
|---|---|
| Feature through all layers | You write the agreement. `kit-database`, then `kit-backend` and `kit-frontend` together. Then `kit-tester` |
| Large search or unknown code | Two or three `kit-scout`, each with another question |
| Technology that is new here | `kit-docs` while you read the code |
| End of a phase | `kit-runner` and `kit-reviewer` together |
| Sign-in, money, private data | Also `kit-security` |
| Before a demo or release | `kit-user` and `kit-release` together |
| Hard bug | `kit-debugger` alone, without your theory |
| New idea or large plan | `kit-product` and `kit-architect` together |

   Only builders and `kit-writer` change files. All others report. `kit-scout`, `kit-docs`, `kit-runner` and `kit-writer` use the fast model, so give them clear and narrow orders, and check surprising answers.
5. **Building at the same time:** give each builder its own folder, or its own git worktree if the tool offers it.
6. **Do not wait idle.** Do other independent work meanwhile. Do not guess what an agent will report.
7. **Join in a fixed order.** Read the real changes, not only the reports. Then run all tests and the main journey, because parts that work alone may not fit together.
8. **Repair the joints yourself:** different names, double helpers, missing links.

For one very hard problem or a very broad task, Antigravity also has its own commands `/boost` and `/swarm`. They need more quota, so ask the user first.

If agents are not available, do the parts one after another in the same order. Tell the user what each part produced and what was checked after joining.
