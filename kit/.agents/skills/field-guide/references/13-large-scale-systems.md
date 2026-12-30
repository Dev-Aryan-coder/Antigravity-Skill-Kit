# 13. Large-scale systems

A large system is not a small system with more servers. At some size, one database, one queue or one popular record becomes the limit, and the design must change. This chapter shows how to calculate before you build, which tools solve which limit, and how ten well-known kinds of systems are designed. Start with the simple version. Add a tool only when a number tells you to.

## Calculate first

**Useful numbers:** one day has 86,400 seconds, so 1 million requests a day is about 12 each second on average. Peaks are often several times higher. Use your own measured peak when you have it.

**Worked example: a photo sharing app**

Assumptions: 2 million daily users, each opens 20 pages and uploads 0.5 photos. Peak is 5 times the average. A photo is 2 MB with small versions included. A page shows data of 50 KB and 1 MB of pictures. Photos are kept 5 years.

| Question | Calculation | Result |
|---|---|---|
| Page reads | 2M x 20 / 86,400 | about 460 per second |
| Reads at peak | 460 x 5 | about 2,300 per second |
| Uploads | 1M / 86,400 | about 12 per second, 60 at peak |
| New storage | 1M x 2 MB | 2 TB a day, about 730 TB a year |
| After 5 years | 730 TB x 5 | about 3.7 PB before copies |
| Picture traffic | 2M x 20 x 1 MB | 40 TB a day |
| Traffic at peak | 40 TB x 8 / 86,400 x 5 | about 18.5 Gbit per second |
| App data at peak | 2,300 x 50 KB | about 115 MB per second |

**What the numbers say:** requests are not the hard part. Storage and picture traffic are. So the main decisions are object storage, a CDN, picture sizes and storage classes. A complicated database would not help.

**How many app copies?** Little's law: `requests at once = requests per second x seconds each`. With 2,300 per second and 0.1 s each, about 230 are active together. If one copy safely handles 50, you need 5, and more for failures, releases and growth, for example 8.

| Term | In simple words | Say this in your prompt |
|---|---|---|
| Capacity estimate | A calculation before building | "Estimate requests, storage, traffic and cost at today's size, 10x and 100x. Show assumptions." |
| Read/write ratio | How often data is read for each write | "State the read/write ratio for each main object, and let it guide caching and copies." |
| Bottleneck | The part that limits all others | "Name the first part that will break at 10x, the evidence, and the cheapest fix." |
| Headroom | Free room for surprises | "Plan to survive the loss of one zone at peak without passing safe use." |

## The usual path of growth

1. One app, one database. Good queries and indexes.
2. Static files and pictures from object storage and a CDN.
3. Several app copies without local state, behind a load balancer.
4. Slow work goes to a queue.
5. Cache for things read very often.
6. Read copies of the database.
7. Move one special load to a fitting store, such as search.
8. Partition the largest tables. Split services along business borders.
9. Several regions.

Many successful products never need step 8. Each step adds a new kind of failure.

## Load balancing

| Term | In simple words | Say this in your prompt |
|---|---|---|
| Load balancer | Shares requests among copies | "Remove unhealthy copies, drain before release, and keep the client address safely." |
| L4 / L7 | Shares connections, or understands HTTP | "Use L7 for routes and headers. Use L4 for raw speed or other protocols. Explain the choice." |
| Least requests | Sends to the least busy copy | "Use least requests when durations differ a lot, and round robin when they are equal." |
| Sticky session | A user stays on one copy | "Avoid sticky sessions. Keep session state in a shared store." |
| Consistent hashing | Few keys move when servers change | "Use consistent hashing so adding a node moves only a small share of keys." |
| Global routing | Sends users to a near region | "Route by delay and health, and explain how users move when a region fails." |

## Caching

```
 Browser -> CDN -> app memory -> shared cache -> database
 fastest, oldest data                       slowest, true data
```

| Term | In simple words | Say this in your prompt |
|---|---|---|
| Cache-aside | App looks in the cache, then the database | "Use cache-aside with a time to live, and delete the entry after a successful write." |
| TTL | How long an entry is valid | "Choose the TTL from how old this data may be, and add random time so entries do not end together." |
| Invalidation | Removing wrong entries | "List every write that must clear this entry, and what happens if clearing fails." |
| Stampede | Everyone rebuilds the same entry | "Let one request rebuild it while others get the old value or wait briefly." |
| Negative cache | Remember "does not exist" | "Cache missing items briefly, so requests for wrong IDs do not reach the database." |
| Cache key | The name of the entry | "Put tenant, user rights, language and version in the key if they change the answer." |

**Typical failure: private data for strangers.** A page with a user's name was cached by address only, and others saw it. *Fix:* private answers are never cached publicly. A test signs in as two users and compares.

**A system must survive an empty cache.** If the database can only live with a full cache, one restart stops everything. Test it, and warm the cache slowly.

## Queues and streams

| | Queue | Stream (log) |
|---|---|---|
| Idea | A task list. Done means removed | A diary. Many readers, each with a position |
| Good for | Emails, pictures, jobs | Events, analytics, rebuilding data |
| Order | Often not guaranteed | Inside one partition |
| Read again | Difficult | Easy, while data is kept |

| Term | In simple words | Say this in your prompt |
|---|---|---|
| At least once | A message may come twice | "Assume repeats. Store the message ID in the same transaction as the effect." |
| Exactly once | Only true inside certain borders | "Explain where the exactly-once promise ends, and add idempotency for outside effects." |
| Outbox pattern | Save data and message together | "Write the event to an outbox table in the same transaction, and publish it afterwards." |
| Partition key | Decides order and spread | "Choose a key that keeps needed order and spreads load. Check the largest key." |
| Consumer lag | How far readers are behind | "Alert on the age of the oldest message, not only on the count." |
| Poison message | One message that always fails | "Move it aside after some tries, so it cannot block its partition." |
| Saga | Several steps with undo steps | "Model the order as a saga: each step, its undo, and what a person sees in between." |

**Typical failure: saved, but nobody was told.** The order was stored, then the program stopped before sending the event. Packing never started. *Fix:* outbox pattern and a regular comparison of both systems.

## Consistency

| Term | In simple words | Say this in your prompt |
|---|---|---|
| Strong consistency | Everyone sees the newest value | "Use strong consistency for balance, stock and permission changes." |
| Eventual consistency | Copies become equal later | "Say how old the data can be, and what the user sees until then." |
| Read your own writes | You see your own change | "After a change, read from the main database or a copy that has reached that position." |
| CAP | During a network split: answer or be correct | "For each operation say whether it refuses or answers with old data when the link is broken." |
| Quorum | A majority must agree | "Explain the read and write quorum, and what happens when one zone is lost." |
| Optimistic lock | Check the version when saving | "Refuse the save if the version changed, and show the user both versions." |
| Fencing token | Stops an old lock holder | "Give each lock a growing number, and let storage refuse older numbers." |

| Data | Usual choice |
|---|---|
| Money, seats, stock at checkout | Strong, one owner for each record |
| Likes, views, feed | Eventual, counted in groups |
| Profile, settings | Read your own writes |
| Permission removed | Fast and strong. Old rights are a security problem |

## Partitioning and hot keys

| Method | Good | Bad |
|---|---|---|
| By range (date, name) | Range questions | New data all hits one part |
| By hash | Even spread | Range questions ask all parts |
| By tenant | Clear border, easy export | One giant customer |
| By region | Near users, data location | Travelling users, global questions |
| Directory (lookup table) | Move single customers | The table must never fail |

| Term | In simple words | Say this in your prompt |
|---|---|---|
| Shard key | Decides where a row lives | "Compare 3 shard keys against our 10 most frequent queries and the biggest customer." |
| Resharding | Changing the split later | "Start with many logical shards on few machines, and plan moving one without a stop." |
| Hot key | One record gets most traffic | "Find the hottest keys. Split counters into parts, copy hot reads, or combine writes." |
| Cross-shard query | A question to all parts | "List the queries that touch all shards, and give each another solution." |
| Unique ID | IDs without a central counter | "Use time-sortable random IDs, and explain what they reveal." |

**Before sharding, try:** better indexes, removing old data, a bigger machine, read copies, moving large text and files out.

## Fan-out

One post must appear for many followers.

| Way | How | Choose when |
|---|---|---|
| On write | Put it into each follower's list now | Many reads, normal follower numbers |
| On read | Collect when someone opens the app | Few reads, or authors with millions of followers |
| Mixed | On write for most, on read for famous authors | Large social products |

## Idempotency at scale

1. The client creates a key for the action, not for the attempt.
2. The server stores key, user and a hash of the request, with a unique rule.
3. The same key while running: answer "in progress". After success: the same answer.
4. The same key with different content: refuse.
5. Effect and key are saved in one transaction. For outside services, pass a key on.
6. Keep keys longer than the longest possible retry, including queues and offline phones.

## Search, media and many customers

| Term | In simple words | Say this in your prompt |
|---|---|---|
| Inverted index | From word to documents | "Keep the database as truth and the search index as a copy we can rebuild." |
| Relevance | Best results first | "Build a list of 50 real searches with expected results, and measure each change." |
| Hybrid search | Words plus meaning | "Combine keyword and vector search, filter by permission inside the search, and compare on our list." |
| Transcoding | Making several video versions | "Transcode in restartable pieces in the background, and show progress." |
| Adaptive streaming | Quality follows the network | "Serve HLS or DASH through a CDN, with short-lived access for private videos." |
| Tenant | One customer organisation | "Put tenant ID into every table, key, queue message, cache key, file path and log line." |
| Noisy neighbour | One customer slows others | "Add limits and fair scheduling for each tenant, and show use for each tenant." |

| Tenant separation | Good | Price |
|---|---|---|
| Shared tables | Cheap, easy updates | One missing filter leaks data. Add database row rules |
| Separate schema | Clearer border | Many migrations |
| Separate database | Strong border, own restore | Cost and automation |
| Separate system | Strongest, for special contracts | Most expensive |

## Reference designs

Each is a starting point. Calculate with your own numbers first.

### 1. Chat
```
 App <-> connection servers <-> message service -> store by conversation
              |                      |
        who is online            queue -> push notification
```
- **Data:** conversation, member, message (conversation ID, growing number, client ID), read position.
- **Hard parts:** order inside a conversation, repeats, offline phones, several devices, large groups, blocking and reporting. End-to-end encryption changes search and moderation, so decide early and use a known protocol.
- **Phases:** two people with saved text; reconnect without loss; groups; push and files; scale connections; moderation.

### 2. Marketplace
```
 Shop -> catalogue/search      Checkout -> order -> payment -> payout
                                  |
                               stock reservation
```
- **Data:** seller, product, stock, order with copied prices, payment, commission, payout, dispute.
- **Hard parts:** one order with several sellers, last item, refunds after payout, fraud, trust and reviews, identity rules for sellers.
- **Phases:** one seller sells one item; many sellers; search; payouts in test mode; returns and disputes; fraud limits.

### 3. Video platform
```
 Upload in parts -> object store -> queue -> transcode -> store -> CDN
                                       |-> thumbnails, captions, checks
```
- **Data:** video, versions, state, view events, rights.
- **Hard parts:** traffic cost, broken uploads, illegal content, counting views, private videos.
- **Phases:** upload and play one format; several qualities; channels and search; recommendations; live video as its own project.

### 4. Ride and delivery tracking
```
 Driver app -> location input -> nearby index (memory) -> matching
                    |-> stream -> history          -> trip service
```
- **Data:** driver state, latest position, trip with fixed states, price copy, position history.
- **Hard parts:** one driver, two trips (one conditional update), bad GPS, no signal, battery, location privacy, safety.
- **Phases:** one trip by hand; live map; matching; price and payment; busy areas; support tools.

### 5. Payment ledger
```
 Request + key -> check -> transaction with balanced entries -> outbox
                                  |-> daily comparison with the bank
```
- **Data:** account, transaction, entries whose sum is zero for each currency. Entries are never changed. A mistake gets a reverse entry.
- **Hard parts:** repeats, holds, rounding, very active accounts, unknown result after a timeout, audit, licences. Moving other people's money often needs a licence, so ask a professional.
- **Phases:** correct entries and proofs; idempotent API; holds and refunds; provider in test mode; daily comparison; limits and approvals.

### 6. Social feed
```
 Post -> store -> fan-out workers -> feed lists -> rank -> app
           |-> famous authors are read at open time
```
- **Data:** user, follow, post, feed list of IDs, reactions as grouped counters.
- **Hard parts:** famous authors, deleted or hidden posts still in lists, paging while new posts arrive, harmful content.
- **Phases:** newest first, on read; paging and pictures; fan-out on write; mixed way; ranking with tests; moderation tools.

### 7. Collaborative editor
```
 Editors <-> document session (one owner) -> log of changes -> snapshots
```
- **Data:** document, ordered changes, snapshots, comments, rights.
- **Hard parts:** two people edit the same word. Use a tested CRDT or operational transform library, do not invent one. Also offline edits, undo for one person, rights removed while editing.
- **Phases:** one editor with history; live cursors; editing together; offline; comments; very large documents.

### 8. Multi-tenant SaaS
```
 Request -> find tenant -> check role and plan -> service -> data by tenant
                     |-> usage meter -> billing
```
- **Data:** tenant, membership, role, plan, limits, usage events, audit log.
- **Hard parts:** data leaks between tenants, company sign-in, limits by plan, one tenant's restore, large customers' wishes without separate code.
- **Phases:** one tenant with strict filters and leak tests; invites and roles; plans and usage; billing in test mode; company sign-in and audit; separation for big customers.

### 9. Notification system
```
 Event -> rules and preferences -> queue per channel -> provider
                                       |-> result, retry, stop list
```
- **Data:** template with version and language, preference, message with a unique reason key, delivery result.
- **Hard parts:** sending twice, night hours by time zone, urgent codes stuck behind a campaign, provider limits, unsubscribe.
- **Phases:** one channel with a repeat key; preferences; separate urgent queue; second provider; campaigns with limits and preview.

### 10. Ticket booking
```
 Waiting room -> seat map (cached) -> hold with end time -> pay -> ticket
                                        one conditional update
```
- **Data:** event, seat with state and version, hold, order, ticket code.
- **Hard parts:** thousands want one seat, payment arrives after the hold ended, bots, fairness, refunds of whole events.
- **Phases:** correct hold and sale for one event; payment edge cases; waiting room; load test with many buyers for one seat; entry scanning offline.

## Common mistakes

- Designing for millions of users before the first hundred.
- No calculation, only product names.
- Microservices that share one database: all the cost, none of the freedom.
- Two writes to two systems without outbox or comparison.
- A shard key chosen without looking at real queries.
- Cache as the only copy of important data.
- Trusting a distributed lock for money without a rule in the database.
- Tests with evenly spread data. Real data has one giant customer and one famous post.
- Forgetting the ways out: export, delete, refund, move a tenant.

## Ready prompts

```text
Design [system] for [users] daily users in [regions]. Main actions: [list with frequency].
First show the calculation: average and peak requests, storage for [years], traffic, cost.
Then the simplest design that meets it, the data model, the API, consistency for each
object, what fails and how, and what changes at 10x. Do not add a part without a number.
```

```text
Attack this design: [design or file]. Look for one hot key, lost or repeated messages,
two users at the same moment, an empty cache, a lost zone, a very large tenant,
and a retry storm. For each: exact order of events, harm, and the smallest fix.
```

```text
Our [part] is near its limit: [measurements]. Find the real bottleneck from the data.
Compare tuning, bigger machine, cache, read copy, queue and partitioning:
gain, work, new risks, way back. Recommend the smallest step and how to measure it.
```

```text
Plan [reference design, for example ticket booking] in phases for a team of [number].
Phase 1 must be a complete thin version. For each phase: goal, data, rules that must
never break, tests with simultaneous users, and the number that triggers the next phase.
```
