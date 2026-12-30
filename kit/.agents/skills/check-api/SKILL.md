---
name: check-api
description: Finds places where a website, app or extension calls an API address that does not exist, uses the wrong method, or expects other fields. Use after changing an API or its callers, when a call returns 404, 405 or empty values, and before a release.
---

# Do both sides of the API agree?

## 1. Addresses and methods, by script
```
node .agents/kit-tools/api-check.cjs
```
- **PROBLEM** lines: open both places. Decide which side is right from the plan and the tests, then repair that side. Do not add a second address only to silence the check.
- **Not decided:** look at each one. It is often another company's service, or an address that is built while the program runs.
- **NOT CHECKED:** one side was not found. Add its folder with `connect-projects`. This is not a success.
- `--all` lists addresses without a known caller. That alone is no reason to delete them: webhooks, health checks and old app versions also call them.

## 2. Fields, by reading
The script does not compare fields. For every address that changed, open the server code and each caller, and make this table:

| Address | Field | Server sends or expects | Caller uses | Same? |
|---|---|---|---|---|

Look at: exact name and capital letters, type (number or text), date format and time zone, empty or missing values, lists and paging, money unit, the form of errors, status codes that the caller handles (400, 401, 403, 404, 409, 429, 500), sign-in header, CORS for the website's address.

## 3. Prove it
Call the changed address for real on the local program: one good call, one refused, one wrong. Compare the real answer with the table. Report what was compared by script, by reading and by running.

For a large product, one agreement file (OpenAPI) that creates the types for all parts is better than checking by hand. Suggest it when there are more than about 30 addresses or the same mistake came twice. Do not add it without a yes.
