# Backend and API

## Decide first
- The list of actions: address and method, who may call it, input, answer, errors, and what it changes.
- One shape for all errors: a stable code for programs and a clear sentence for people.
- Which actions may be sent twice by accident. They need protection (an idempotency key or a unique rule in the database).
- Which work is slow and must run in the background.

## Build
- Keep layers thin: receive and check -> do the rule -> store. Rules must not know about HTTP, so they can be tested alone.
- For every request, in this order: size limit, who is it, valid input, may this person do this to **this** record, do it, answer.
- Accept only known fields. Never copy the whole request into a database object.
- The server decides price, role, owner, status and time. Never trust them from the client.
- Answer only with fields the client needs. Never return password hashes, tokens or internal notes.
- Status codes: 200/201/204 good, 400 or 422 bad input, 401 not signed in, 403 not allowed (or 404 to hide that it exists), 404, 409 conflict, 429 too many, 500 our mistake, 503 try later.
- Lists always have a maximum size, a fixed order and paging.
- Every outside call has a time limit. Repeat only safe actions, a few times, with growing waits.
- Webhooks: check the signature on the raw body, answer fast, accept the same event twice, do not trust the order.
- Settings come from environment variables, checked at start.
- Log a request ID, the action, result and time. Never passwords, tokens or full private data.

## Usual bugs
- Signed in is checked, but not whether the record belongs to this user.
- "Check, then save" without protection: two requests at once both pass.
- Several database writes without a transaction: half is saved after an error.
- One database question for each list item (N+1).
- An error is caught and ignored, and the client hears "success".
- A missing `await`: the answer goes out before the work is finished, and errors are lost.
- CORS set to `*` to make an error disappear. CORS is not access protection.
- 500 for a mistake by the user, or internal error text sent to the user.
- The time zone of the server used for a user's day.
- Memory used for sessions or counters, which breaks after a restart or with two servers.

## Check
For each endpoint: good, missing field, wrong type, too large, signed out, other user's record, normal user on an admin action, same request twice, two at once, not found, outside service down. Check the status, the body **and** the stored data.
