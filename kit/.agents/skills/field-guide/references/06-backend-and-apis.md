# 6. Backend and APIs

The backend is the part of a product that users do not see: it receives requests, decides what is allowed, applies the rules, stores data and talks to other services. An API is the agreed way in which programs talk to it. This chapter gives you the words for each choice, when to use it, and exact sentences for your prompt. For a check of finished code, use the guide `check-app/references/backend-api.md`.

## 1. The path of one request

```
client -> DNS -> TLS -> proxy / load balancer -> app server
                                                    |
          limit size -> who are you? -> valid input? -> may you do this?
                                                    |
                         rule (use case) -> database / queue / service
                                                    |
                         answer + log + metric  <---+
```

Keep the parts separate: the **handler** understands HTTP, the **use case** knows the rule, the **repository** knows the database. Then the same rule can be called from an API, a queue worker, a command or a test.

| Term | In simple words | Say this in your prompt |
|---|---|---|
| HTTP method | What kind of action: GET reads, POST creates, PUT replaces, PATCH changes, DELETE removes | "Use GET only for reading without side effects, and make PUT and DELETE safe to repeat." |
| Status code | A number that says how it ended | "Return the correct status code for each case and list them in the API contract." |
| Header | Extra information about the message | "Set `Content-Type`, caching and security headers on purpose, not by default." |
| Middleware | Code that runs around every request | "Put authentication, request ID, size limit and error handling in middleware, and keep business rules out of it." |
| Stateless server | The server keeps nothing in its own memory between requests | "Keep the app servers stateless so that we can run several copies and restart any of them." |
| Reverse proxy | A server in front that handles TLS, limits and routing | "Trust forwarded client addresses only from our own proxy." |
| TLS | Encryption between client and server | "Use HTTPS everywhere, also between our own services when they cross a network." |
| Timeout budget | A total time for the whole request, shared by all steps | "Give each request a total deadline and pass the remaining time to every downstream call." |
| Backpressure | Refusing or slowing work when the system is full | "When the queue or pool is full, answer 429 or 503 quickly instead of accepting more work." |
| Graceful shutdown | Finish current work before stopping | "On a stop signal, stop accepting requests, finish the current ones within a limit, then close connections." |

## 2. Styles of API

| Style | Choose it when | Avoid it when |
|---|---|---|
| **REST** over HTTP with JSON | Public APIs, web and mobile clients, simple caching. The normal first choice | Screens need very different shapes of deeply linked data |
| **GraphQL** | Many clients need different fields from a connected data model | A small app, simple CRUD, or nobody will manage query cost and field permissions |
| **gRPC** | Fast calls between your own services, streaming, strict contracts | Direct use from a browser without a gateway, or public beginners' APIs |
| **Typed RPC in one codebase** | One team owns client and server in the same language | Other companies or languages must call it |
| **Webhook** | Another system must be told that something happened | The receiver needs an answer now |
| **SSE** | Server sends a one-way stream: progress, AI text, notifications | The client also sends many messages on the same channel |
| **WebSocket** | Two-way live traffic: chat, games, shared editing | A refresh every 30 seconds is good enough |
| **Message queue or event log** | Work can happen later, or several systems react | The user must see the result in the same moment |

| Term | In simple words | Say this in your prompt |
|---|---|---|
| Resource | A thing with an address, such as `/orders/42` | "Model the API around resources with plural nouns, and use an action address only when no resource fits." |
| OpenAPI | A machine-readable description of a REST API | "Write the OpenAPI contract first, generate types from it, and fail the build when the code and contract differ." |
| GraphQL resolver | The function that fetches one field | "Batch resolver loads per request to prevent N+1 queries, and check permission in the domain layer, not only at the top field." |
| Query cost limit | A stop for expensive GraphQL queries | "Limit depth, cost and page size, and allow only registered queries for our own production clients." |
| Protobuf | The contract format commonly used by gRPC | "Never reuse a field number. Mark removed numbers as reserved." |
| SSE event ID | A mark that lets a client continue a stream | "Give each event an ID and resume from `Last-Event-ID` after a reconnect." |
| Heartbeat | A small message that proves the connection lives | "Send heartbeats, detect dead sockets, and reconnect with growing random waits." |
| Fan-out | One event goes to many connections or systems | "Use a shared broker so that a message reaches users connected to any server." |

## 3. Designing a good API

**Method**
1. List what clients need to achieve, not your tables.
2. Name the resources and their owners.
3. Write three example requests and answers for each action, including one refusal.
4. Decide errors, paging, filtering, time format and IDs once for the whole API.
5. Let a client developer (or a second AI chat) try to use it from the contract alone.
6. Only then write the server.

| Term | In simple words | Say this in your prompt |
|---|---|---|
| Contract first | Agree on the shape before writing code | "Propose the API contract with example requests, answers and errors. Wait for my yes before coding." |
| Problem format | One shape for all errors | "Use one error format with a stable code, a human message, field errors and a request ID." |
| Offset paging | Skip 40, take 20 | "Use offset paging only for small lists where jumping to a page matters." |
| Cursor paging | Continue after the last item seen | "Use cursor paging with a unique, stable sort order, so that new rows cause no gaps or repeats." |
| Sparse fields | The client asks for only some fields | "Allow a list of permitted fields, and never return private fields by request." |
| Idempotency key | A client-made ID that makes a repeat harmless | "Accept an idempotency key on every action that creates or charges. Store the key with the result and return that result on a repeat." |
| Optimistic concurrency | Refuse a change based on old data | "Return a version or ETag and require it on update. Answer 409 or 412 when it is stale." |
| Conditional request | "Send it only if it changed" | "Support ETag so that unchanged data returns 304." |
| Bulk endpoint | Many items in one call | "Limit the batch size and report success or failure for each item." |
| Long-running operation | Work that takes minutes | "Answer 202 with a job address that shows state, progress, result and error, and allow cancelling." |
| Backward compatible | Old clients still work | "Only add optional fields. Clients must ignore unknown fields." |
| Versioning | Two contracts live side by side | "Create a new version only for a breaking change. Announce, measure use, then remove the old one." |
| Deprecation | A planned goodbye | "Mark the old field as deprecated, log who still uses it, and give the removal plan." |

**Versioning choices:** an address prefix (`/v1`) is easy to see and test. A header keeps addresses clean but is easier to forget. Date-based versions suit public APIs with many outside clients. Choose one and use it everywhere.

## 4. Who are you, and what may you do?

**Authentication** answers "who are you?". **Authorisation** answers "may you do this to this thing?". They are two separate checks.

### Ways to sign in

| Way | Choose it when | Watch out |
|---|---|---|
| **Server session in a cookie** | A normal web app. Simple and easy to end | Protect against CSRF. Several servers need a shared session store |
| **Short access token plus refresh token** | Mobile apps, several APIs, outside clients | Ending a token early is hard. Rotate refresh tokens and detect reuse |
| **OAuth 2 / OpenID Connect** | "Sign in with ...", or apps acting for a user | Use the authorisation code flow with PKCE, and a maintained library |
| **Passkey (WebAuthn)** | You want sign-in that resists phishing | Plan for lost devices and account recovery |
| **Enterprise SSO (SAML or OIDC)** | Companies control their own staff accounts | Each customer needs own settings, and also removal of leavers |
| **API key** | A program calls your public API | Show it once, store only a hash, allow rotation and scopes |
| **Workload identity / mutual TLS** | Service to service | Prefer short-lived identity from the platform over shared passwords |

| Term | In simple words | Say this in your prompt |
|---|---|---|
| JWT | A signed text with claims. Signed does not mean secret | "Verify signature, allowed algorithm, issuer, audience and expiry. Put no private data in the token." |
| Refresh rotation | Each refresh token works once | "Rotate refresh tokens and end the whole family when an old one is reused." |
| PKCE | Protects the OAuth code from theft | "Use authorisation code with PKCE, exact redirect addresses, `state`, and `nonce` for OpenID Connect." |
| Scope | What a token may be used for | "Give each token the smallest scope, and still check ownership of the record." |
| MFA | A second proof of identity | "Require MFA for admins and ask again before sensitive changes." |
| Step-up | Ask for fresh proof only for risky actions | "Require recent sign-in before changing email, payout or security settings." |
| RBAC | Rights by role: teacher, admin | "Create a role x action table, deny by default, and test every row." |
| ABAC | Rights by facts: owner, department, time, state | "Write the policy as: subject, action, resource, context. Keep it in one place, not in each handler." |
| ReBAC | Rights through relations: member of the team that owns the folder | "Model sharing as relations and test inherited and removed access." |
| Tenant isolation | Company A can never reach company B | "Take the tenant from the verified identity, never from the request. Add it to every query, cache key, file path and job." |
| SCIM | Automatic creation and removal of staff accounts | "Support provisioning so that a person removed by the customer loses access." |
| Impersonation | Support staff sees what a user sees | "Allow it only with a reason, a time limit, a visible banner and an audit entry of both people." |

## 5. Work that happens later

If work is slow, may be repeated, or depends on a weak outside service, do not do it inside the request.

```
request -> save order + outbox row (same transaction) -> answer 202
                     |
              relay -> queue -> worker -> email / PDF / partner
                                  |
                       fails too often -> dead-letter queue + alert
```

| Term | In simple words | Say this in your prompt |
|---|---|---|
| Queue | A waiting line, usually one worker takes each job | "Move this to a queue. Store the job state and show it to the user." |
| Event log | An ordered record many readers can replay | "Use an event log only because we need replay and several independent readers." |
| At least once | A message may arrive twice | "Assume at-least-once delivery and make the handler idempotent with a processed-message table." |
| Outbox | Save the event with the data, send it afterwards | "Use a transactional outbox so that we never save without sending or send without saving." |
| Inbox | Remember which messages were already handled | "Record the message ID in the same transaction as its effect." |
| Dead-letter queue | A place for jobs that keep failing | "After limited tries, move the job aside, alert a person and offer a safe replay." |
| Visibility timeout | How long a job is hidden while one worker has it | "Make the timeout longer than the work, or extend it while the worker is alive." |
| Partition key | What must stay in order together | "Partition by account ID, because order matters only inside one account." |
| Saga | Many steps with an undo action for each | "Design the saga: steps, compensation, timeout and the state after each failure." |
| Workflow engine | A tool that remembers long processes | "Use durable workflows because this process waits days and must survive restarts." |
| Scheduler | Starts work by the clock | "State the time zone, allow only one run at a time, and define what happens after a missed run." |

## 6. Doing many things at once

| Model | Good for | Danger |
|---|---|---|
| **Threads** | Waiting and calculating, mature libraries | Shared data without locks, too many threads |
| **Event loop (async)** | Very many waiting connections | One heavy calculation blocks everyone |
| **Lightweight threads, goroutines** | Many waiting tasks in simple style | Leaked tasks, unlimited starts |
| **Actors** | Many independent things with own state: rooms, devices | Full mailboxes, hard debugging |
| **Processes** | Isolation, using all CPU cores | More memory, slower exchange |

| Term | In simple words | Say this in your prompt |
|---|---|---|
| Race condition | The result depends on who is faster | "Show two requests running at the same moment and prove that only one wins." |
| Deadlock | Two wait for each other forever | "Always take locks in the same order and set a lock timeout." |
| Structured concurrency | Child tasks end with their parent | "Cancel all child tasks when the request ends or one fails." |
| Bulkhead | Separate limits so one part cannot use everything | "Give the slow partner its own small pool." |
| Circuit breaker | Stop calling a broken service for a while | "Open the circuit after repeated failures, serve a fallback, and test again carefully." |
| Jitter | Random extra wait | "Retry with growing waits and jitter, only for safe operations and only at one layer." |
| Distributed lock | One worker at a time across servers | "Avoid it if a unique rule or conditional update is enough. Otherwise use a lease with a fencing token." |

## 7. Limits, files and live collaboration

| Term | In simple words | Say this in your prompt |
|---|---|---|
| Token bucket | Allows short bursts up to a steady rate | "Limit by account and address with a token bucket, return 429 with `Retry-After`." |
| Quota | A total for a day or month | "Take from the quota with one atomic update before the work, and give it back on failure." |
| Load shedding | Drop less important work under stress | "Protect sign-in and payment first. Drop reports and suggestions first." |
| Signed URL | A short-lived link for one file | "Upload directly to private storage with a short-lived signed URL limited by size and type." |
| Multipart upload | A large file in parts | "Support resume, check the checksum, and remove abandoned parts." |
| Quarantine | A new file waits until it is checked | "Keep uploads private until type check and malware scan pass." |
| Range request | Read only a part of a file | "Support range requests for video and large downloads." |
| Presence | Who is online now | "Treat presence as temporary data with expiry, not as a database truth." |
| OT | Changes are transformed to fit each other | "Use a proven library for operational transformation. Do not write it ourselves." |
| CRDT | Data that merges without a central judge | "Use a maintained CRDT library, and plan history size, permissions and compaction." |
| Snapshot + log | Full state plus later changes | "Store regular snapshots and the changes after them, so that opening is fast." |

**Live editing, from simple to hard:** lock the record -> last save wins with a warning -> version check and merge -> OT or CRDT. Choose the simplest one that users can accept.

## 8. Large and high-level systems

| Situation | What changes |
|---|---|
| Many teams | A contract for each service, an owner, compatibility tests, a shared error and identity standard |
| Many tenants | Limits for each tenant, noisy neighbour protection, own keys or region for special customers |
| Many regions | Decide where each account is written. Reading nearby is easy, writing everywhere is hard |
| Public platform | Keys, scopes, sandbox, usage page, signed webhooks with replay, change log, support rules |
| Regulated data | Audit log that cannot be changed quietly, retention rules, separated duties |
| Very high traffic | Cache at the edge, asynchronous writes, load tests, planned degradation |

**API gateway** (one front door for limits and identity) is useful with several services. Business rules do not belong in it. **Backend for frontend** gives web and mobile their own thin API when their needs really differ. A **service mesh** is useful only when many services make network rules hard to manage by hand.

## 9. Typical failure cases

| What happened | Cause | Fix |
|---|---|---|
| Customers were charged twice after a slow network | The app repeated the request, the server treated it as new | Idempotency key stored together with the payment record |
| One slow partner stopped the whole site | No timeout, all workers were waiting | Timeout, own pool, circuit breaker, background work |
| Retry storm after a short outage | Three layers each repeated three times: up to 27 calls | Retry in one layer, jitter, limited retry budget |
| A company saw another company's report | The cache key had no tenant | Tenant in every key, and an automatic test with two tenants |
| Webhook events were lost | The work was done before answering, and it timed out | Verify, store, answer quickly, then process |
| Old mobile apps crashed after an update | A field was removed | Only add. Measure old versions before removing |
| A finished job ran again | It took longer than the visibility timeout | Extend the lease and make the job idempotent |

## Common mistakes
- Starting with microservices. Begin with one well-divided program and split it for a measured reason.
- Using JWT because it sounds modern, when a normal session cookie is simpler and easier to end.
- Checking the role but not the owner of the record.
- "Exactly once" as a promise. Design so that twice does no harm.
- Errors as free text that clients must guess.
- WebSocket for data that changes once a day.
- Sending database objects directly as API answers.
- Building your own identity system, message broker or merge algorithm.

## Ready prompts

```text
Design the API for [product]. Clients: [web, mobile, partners].
Main actions: [list]. Roles: [list].
Give me: resources, a contract with example requests and answers, one error
format, paging, idempotency, a role x action table, and rate limits.
Explain each choice in one line. Do not write code before I agree.
```

```text
Choose the sign-in method for [product] with [users, devices, companies].
Compare at most three options by security, effort, recovery of accounts
and ending access. Recommend one. Use a maintained library or service.
List the tests that prove that user A cannot reach the data of user B.
```

```text
This action is slow or unreliable: [action].
Move it to the background. Show the states, retry rules, idempotency,
dead-letter handling, what the user sees, and how staff can replay it.
Then test: worker killed halfway, same message twice, partner down 1 hour.
```

```text
Review this backend design for [expected load and data]: [design or path].
Look for single points of failure, missing timeouts, races, tenant
leaks, and work that belongs in a queue. Each: scenario, harm, smallest fix.
Tell me also which parts are more complex than we need.
```
