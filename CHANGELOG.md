# What is new

## 1.1.1
- The API check no longer gives false alarms when a program is built with a generated client (`type: 'http'`), or when the router is written by hand (`if (pathname === '/login')`).

## 1.1.0
- **No shortcuts, and it is checked.** When the AI wants to stop, `kit-finish` reads the code that it has just written. Cut-off code, TODO, sample data, empty buttons, swallowed errors and switched-off tests go back to it once. The idea came from the first user feedback: "Antigravity takes shortcuts. You need to put that rule in, or you end up with half-baked stuff."
- Already installed? Run the installation line again with `--update` at the end.

## 1.0.0
- First version: 45 skills, 17 agents, 6 rules, 8 tools and the handbook.
