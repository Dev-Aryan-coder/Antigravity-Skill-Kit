---
name: ready-parts
description: Decides whether to use a finished service or library or to build it, for common needs such as sign-in, payments, email, uploads, search, jobs, chat, tables, editors, maps, PDF, translation and admin pages, with the traps of each. Use before building any common part.
---

# Do not build what already exists

Beginners and AIs like to write everything new. Experts use proven parts for solved problems, and spend their time on what makes the product special.

## Decide
| Question | Then |
|---|---|
| Is it already in the project or framework? | Use that |
| Would a mistake cost money, safety or trust (sign-in, payment, encryption)? | Trusted service or library, never your own |
| Do hundreds of products need the same (email, calendar, table, editor)? | Library or service |
| Under about 50 lines, simple and clear? | Write it yourself. A package for it is a burden |
| Is it the reason why people choose this product? | Build it yourself, with care |

## Steps
1. Open the guide: `references/accounts-and-money.md`, `references/content-and-communication.md` or `references/screens-and-data.md`.
2. Choose at most three candidates that fit the stack. For each one look up: last release, supported versions, licence, size, price now and at 100 times the use, where data is stored, how to leave. Use `use-docs` and `node .agents/kit-tools/versions.cjs npm:name`.
3. **Check the exact name.** Invented or almost equal package names are a known way to spread harmful code. The name must come from the official page.
4. Show the user a small table with one recommendation. A new service with cost or private data needs a yes.
5. Try it in a tiny example first. Then put it behind **one own file**, so that it can be exchanged later.
6. Test the traps of the guide, not only the good case.
7. Write the decision into `docs/PROJECT-NOTES.md`.
