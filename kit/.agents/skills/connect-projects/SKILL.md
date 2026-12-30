---
name: connect-projects
description: Works on one product that has several folders or repositories, such as website, backend, phone app and extension. Use when a feature or fix touches more than one of them, or when the user says that parts do not fit together.
---

# Connect several projects

## Set up once
1. Find out which folders belong to the product. Look for server addresses and names in the settings, then ask the user if one is missing.
2. From the main folder, with the real paths:
   ```
   node .agents/kit-tools/map.cjs --init "../website" "../backend"
   ```
   This writes `docs/PROJECTS.json`. It changes nothing in the other folders.
3. Fill in `job` for each part in a few words. If a part needs a special check command, add `"checks": ["command"]`.
4. If you may not open the other folders, ask the user to add them to the workspace. Do not guess what is inside.

## A change through several parts
1. **Agreement first.** Write down address, method, fields with types, errors and who may call it, with one example of request and answer. All parts follow this text.
2. **Look at every part,** also those you do not expect. Use `what-breaks` with the address or name.
3. **Order:** database, backend, then each program that uses it. The backend must accept the old form as long as old programs are in use. An installed app or extension is updated later than a website, or never.
4. **One part at a time.** Follow the style of that part. Check it before you go to the next.
5. **Compare** with `check-api`, then run `check-all`.
6. **Try the real journey** through all parts: start them together and do what the user does.

## Several git repositories
- Look at `git status` in each one before and after. Tell the user which repositories changed.
- One commit for each repository, with the same short title, only when the user asks.
- Say in which order they must go live, and what happens in the minutes between.

Never copy secrets from one part to another, and never print them.
