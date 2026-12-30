---
name: check-health
description: Checks how healthy a project is to work on, such as secrets in git, silenced errors, missing tests, very long files, unexplained settings and unsafe packages, and follows it over time. Use every few phases, before a release, when taking over a project, or when work becomes slow and changes keep breaking things.
---

# Health check

`check-app` asks "is the product good for users?". This skill asks "can we keep working on it safely?".

```
node .agents/kit-tools/health.cjs --save
```
`--save` adds one line to `docs/HEALTH.md`, so you see the direction. `--all` shows every place. `--online` also asks npm about known security holes: it sends the package list, so tell the user first. For old packages use `node .agents/kit-tools/versions.cjs`.

## Read it with sense
1. **Open every "Stop" and "Important" place** before you report it. The tool finds patterns, and some are harmless. Say which ones were false alarms.
2. A real secret in git: the user must make a **new key** at the provider. Removing the line does not help. Name the place, never the value.
3. Look also for what a tool cannot see: names that nobody understands, the same rule in three places, a file that everybody fears.

## Report
At most ten lines: better or worse than last time, what is urgent, and the **three** things that help most, each with effort (small, medium, large). Do not demand that all numbers become zero.

## Repair
Only after a yes. Secrets first, then tests for the most used files, then the rest. Clean up **where you work anyway**, with `simplify-code` or `change-safely`. A big clean-up of everything at once usually breaks more than it repairs.
