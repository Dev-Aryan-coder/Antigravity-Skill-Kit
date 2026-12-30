---
name: release-app
description: Prepares software to go live and checks it after release, with a way back. Use when the user wants to deploy, host, publish, launch, submit to a store, or prepare a live demo.
---

# Release

Read `.agents/skills/check-app/references/release.md` first, and the host's or store's current official guide. Prices, limits and steps change.

1. **Ready?** Run `find-gaps` and `check-app`. Do not release with an open problem that loses data, leaks data or stops the main journey.
2. **Build the real version** from a clean copy, with the same commands the host will use. Start it with live-like settings.
3. **Settings:** list every variable by name, where it is set, and what happens if it is missing. The program must refuse to start without a required one, and say which. Never show the values.
4. **Data:** try the database change on a copy. Make a backup.
5. **Write the way back** before releasing: exact steps, and how long it takes.
6. **Ask for a yes.** The user signs in, enters secrets and payment details, and approves the release. Give exact steps, one at a time.
7. **After release,** on the live address, with a test account: open it, sign up, do the main journey, try one error, check the phone view, look at the logs, and confirm that private pages are closed when signed out.
8. **Watch it.** An outside check that it is up, error reports, disk and cost limits, expiry dates of domains, certificates and free plans.
9. **Write down:** address, version, date, how to update, how to go back, who has access.

If something is broken after release, go back first and look for the cause second.
