---
name: check-app
description: Checks a whole application, or one area of it, for the problems that experienced developers look for in UI, backend, API, database, security, speed, reliability and release. Use when the user asks if the app is good, safe or ready, asks to find all problems, or does not know what to check.
---

# Check an app

The user may not know which questions to ask. Ask them for the user.

## 1. Choose the guides
Look at what the project really contains, then read only the guides that match, in `references/`:

| Guide | When |
|---|---|
| `references/frontend.md` | Any screen |
| `references/backend-api.md` | A server, API or webhook |
| `references/database.md` | Any stored data |
| `references/security.md` | Always for anything online, with accounts, files or secrets |
| `references/reliability.md` | Outside services, background jobs, several users, live updates |
| `references/performance.md` | Slow, large data or many users |
| `references/release.md` | Going live, or already live |
| `references/ai-features.md` | Calls an AI model |
| `references/integrations.md` | Payments, email, SMS, files, maps, other services |
| `references/apps-and-tools.md` | Phone, desktop, extension, game, command-line tool, library |
| `references/data-and-automation.md` | Scripts, data processing, machine learning, bots, scheduled jobs |

If the user named an area, check only that one.

## 2. Check
- First follow the main journey in the running program.
- Go through "Usual bugs" and "Check" in each guide. Open the code for every line. Do not assume that a framework does it.
- Try it: send the bad request, open the other user's address, shrink the window. Only against the user's own project on this computer or a test copy.

## 3. Confirm
For each problem write the exact steps and what goes wrong. If you cannot show it, mark it "possible" and say how to find out. Remove problems that cannot happen in this project.

## 4. Report

| Level | Meaning |
|---|---|
| Stop | Loses or leaks data or money, or the main journey is broken. Fix before anyone uses it |
| Important | Real users will meet it |
| Later | Small, or only with many users |

For each: where (`file:line`), what happens to a real person, the fix, and the effort (small, medium, large). Then list what was checked and fine, and what was **not** checked and why. Give the 3 things to do first.

Do not change code unless the user asked for fixes. When fixing, use `fix-bug`, one problem at a time.
