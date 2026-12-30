---
name: change-safely
description: Makes risky changes to working software without breaking it or losing data. Use for refactoring, upgrading libraries or frameworks, changing the database, renaming, moving to another stack, or replacing a part.
---

# Change safely

1. **Say what must stay the same.** List the behaviour, data, addresses and files that others depend on.
2. **Protect it first.** Run the tests. If the behaviour has no test, write one that describes what happens today, including strange parts.
3. **Know who uses it.** Start with `what-breaks`. Search every caller, setting, document, stored value and outside client.
4. **Have a way back:** clean git state, a backup of real data that was restored once as a trial, and the steps to return.
5. **Go in small steps.** After each one the program runs and the tests pass. Never mix restructuring with new behaviour in one step.

**Library upgrade:** read the official migration notes for every version in between. Upgrade one major thing at a time. Read the warnings. Commit the lock file with it.

**Database change (expand, move, shrink):**
1. Add the new column or table. The old code still works.
2. Write to both, and copy the old data in small groups. Count rows before and after.
3. Read from the new one. Compare the results.
4. Remove the old one later, after a backup, as its own step, and only with the user's yes.

**Replacing a part:** build the new one beside the old one, compare both with the same input, switch, then remove the old one.

**API used by others:** adding is safe. Renaming, removing or changing a meaning is not. Keep the old form working until its users have moved.

Finish with `verify-work`. Tell the user what changed, what stayed the same, and how to go back.
