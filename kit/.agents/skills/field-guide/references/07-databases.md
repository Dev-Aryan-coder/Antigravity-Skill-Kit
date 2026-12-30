# 7. Databases and data storage

Code can be rewritten in a week, but data stays for years. This chapter explains how to describe data, which kind of database fits, how to keep data correct when many people use it at once, and how to grow. For a check of finished work, use `check-app/references/database.md`.

## 1. From idea to data model

**Method**
1. Write 10 to 20 true sentences: "A student belongs to one or more batches." "A payment is never deleted."
2. Nouns become **entities**, facts become **fields**, verbs often become **relations** or **events**.
3. For each relation ask: one or many on both sides? May it be empty? What happens on deletion?
4. For each entity ask: what makes it unique in real life? Who owns it? Which states can it have?
5. Write the 10 most important questions the product will ask. The model must answer them simply.
6. Try the model with ugly examples: twins with the same name, a price change, a cancelled order, a person in two roles.

| Term | In simple words | Say this in your prompt |
|---|---|---|
| Entity | A thing we remember | "List the entities, their fields, owner, states and lifetime before you create tables." |
| Primary key | The identity of a row | "Use a stable key without business meaning, and add unique rules for the real-life identity." |
| UUID | An ID that can be created anywhere | "Use time-ordered IDs if we create IDs outside the database, and explain the index effect." |
| Foreign key | A link the database checks | "Add foreign keys and state the delete rule for each one: restrict, cascade or set null." |
| Junction table | The table between two "many" sides | "Model enrolment as its own table with start date, end date and status." |
| ER diagram | A picture of entities and links | "Draw the ER diagram as text and mark one-to-many and many-to-many." |
| Invariant | Something always true | "List the invariants and enforce each in the database where it can be done." |
| Soft delete | Marked as deleted, still there | "Use soft delete only with a reason, and handle unique rules, filters and final removal." |
| Audit table | Who changed what, and when | "Record actor, time, action, old and new values for money and permission changes." |
| Temporal data | Facts with a valid period | "Store valid-from and valid-to, and prevent overlapping periods." |
| Snapshot field | A copy of a value at that time | "Copy price, tax and address into the order, because later changes must not alter history." |

### Normalisation

**Normalisation** means that each fact is stored in one place.
- **1NF:** one value in a field, no lists in a text column.
- **2NF:** in a table with a combined key, every field depends on the whole key.
- **3NF:** fields depend on the key, not on another ordinary field. A batch name belongs to the batch, not to each student.

Start normalised. **Denormalise** (store a copy) only for a measured reason, and write who updates the copy and how it is repaired.

| Pattern | Use it when | Danger |
|---|---|---|
| JSON column | The fields differ widely and are rarely searched | It becomes a hiding place for important data |
| One table with a type field | The kinds are nearly equal | Many empty columns |
| One table for each kind | The kinds are very different | Queries over all kinds are harder |
| Key-value rows for free fields | Users define their own fields | No types, slow and complex queries |
| Event sourcing | Full history is the product: ledgers, some trading | Much more complex. An audit table is often enough |
| Tree by parent ID, path or closure table | Folders, categories, comments | Choose by whether you read or move branches more often |

## 2. SQL words you need

| Term | In simple words | Say this in your prompt |
|---|---|---|
| Inner join | Only rows with a partner on both sides | "Use an inner join only if rows without a partner should disappear." |
| Left join | All rows from the left, partner if any | "Show students without payments too. Keep the filter for payments in the `ON` part." |
| Aggregate | Sum, count, average for a group | "Check that joins do not multiply rows before summing." |
| Window function | A calculation over neighbours without merging rows | "Use a window function for running total, rank and newest row in each group." |
| CTE | A named step in a query | "Split the query into named steps and explain each step." |
| View | A saved query | "Create a view for reports, so the rule exists once." |
| Materialised view | A saved query with stored results | "Tell me how it is refreshed and how old it may be." |
| Upsert | Insert, or update if it exists | "Use upsert on the unique key instead of check-then-insert." |
| Stored procedure | Code inside the database | "Use it only where being close to the data matters. Keep it in git and test it." |
| Query plan | How the database will do the work | "Show the plan with real row counts and explain the most expensive step." |

## 3. Indexes

An index is like the index of a book: faster to find, but it must be updated with every change.

| Term | In simple words | Say this in your prompt |
|---|---|---|
| B-tree | The normal sorted index | "Add an index for this query and show the plan before and after with realistic data." |
| Composite index | Index on several fields in order | "Put equality fields first, then the range or sort field, and explain the order." |
| Covering index | Contains all fields the query needs | "Consider a covering index for this frequent read, and show the write cost." |
| Partial index | Only some rows | "Index only the open jobs, because finished ones are never searched." |
| Selectivity | How much the index narrows | "Do not index a yes/no field alone unless one value is rare." |
| Full-text index | Finds words | "Handle language, spelling, prefix search and ranking. Show examples." |
| Vector index | Finds similar meaning | "Measure recall against exact search, not only speed, and filter by permission." |
| Unused index | Costs without benefit | "List unused and duplicate indexes. Suggest removal, do not remove." |

An index often does not help when a function hides the column, the text search starts with a wildcard, the types differ, or most rows match anyway.

## 4. Many people at the same time

A **transaction** is a group of changes that succeed or fail together. **ACID** means: all or nothing, rules stay true, transactions do not disturb each other more than allowed, and confirmed data survives a crash.

| Isolation level | Prevents | Can still happen |
|---|---|---|
| Read committed | Reading unconfirmed data | The same query gives two answers in one transaction |
| Repeatable read / snapshot | Changing answers inside one transaction | Write skew: two valid changes break a rule together |
| Serializable | All of these, as if one after another | Some transactions are refused and must be tried again |

Names and exact behaviour differ between databases. Tell the AI which one you use and ask it to read that documentation.

| Term | In simple words | Say this in your prompt |
|---|---|---|
| Lost update | The second save removes the first | "Use a version column and refuse the save when the version changed." |
| Write skew | Two people each check a rule, and both break it | "Two doctors leave duty at once. Prove that at least one stays." |
| Row lock | Reserve the row while working | "Lock the rows in a fixed order and keep the transaction short." |
| Atomic update | Check and change in one statement | "Decrease stock with `WHERE stock >= n` and check the number of changed rows." |
| Skip locked | Workers take different jobs | "Let workers claim jobs with row locks and skip locked rows, if our database supports it." |
| Deadlock retry | Try the whole transaction again | "Retry the entire transaction on deadlock or serialization failure, with a limit." |
| Long transaction | Keeps locks and old versions | "Do not call outside services or wait for users inside a transaction." |
| Ledger | Money as entries that are never edited | "Use double-entry bookkeeping: every transfer has balanced entries, and corrections are new entries." |

## 5. Which kind of database?

**Default: one relational database.** It handles most products far longer than people expect. Add another store only when a real need appears, and name the source of truth.

| Kind | Choose it when | Avoid it when | Examples |
|---|---|---|---|
| **Relational** | Linked data, money, rules, reports | Extreme write load across regions without planning | PostgreSQL, MySQL, SQL Server |
| **Embedded** | Phone, desktop, tests, small sites | Many servers write at once | SQLite, DuckDB (analysis) |
| **Document** | You read and write whole documents with varying shape | Many links and cross-document rules | MongoDB, Firestore |
| **Key-value** | Cache, sessions, counters, very simple access | You need to search by other fields | Redis, DynamoDB |
| **Wide-column** | Huge writes with known queries | You do not know the queries yet | Cassandra, Bigtable |
| **Columnar / warehouse** | Sums over millions of rows | Many small updates | BigQuery, Snowflake, ClickHouse |
| **Graph** | The path between things is the question | Only one or two simple joins | Neo4j |
| **Time-series** | Measurements over time, thinning old data | Ordinary business data | TimescaleDB, InfluxDB |
| **Search** | Text search, filters, ranking | As the only copy of the data | OpenSearch, Elasticsearch |
| **Vector** | Similar meaning, pictures, AI retrieval | Exact match is what users need | pgvector, dedicated vector stores |
| **Object storage** | Files, pictures, backups | Small records changed often | S3-compatible storage |

In document and key-value stores you design from the **questions** backwards: list each access, then choose keys. In relational stores you design from the **facts**, then add indexes.

| Term | In simple words | Say this in your prompt |
|---|---|---|
| Source of truth | The store that is right in a conflict | "The relational database is the truth. Search and cache can be rebuilt from it. Write the rebuild command." |
| Change data capture | Follow the changes of a database | "Feed the search index by change capture or outbox, not by a second write in the request." |
| Hot key | One key gets most of the traffic | "Tell me which key could become hot and how we spread it." |
| Embedding | Numbers that represent meaning | "Store the model name with each embedding and plan the rebuild when the model changes." |
| Retention | How long data is kept | "Define retention for each kind of data and test the deletion job." |

## 6. Caching

| Pattern | How it works | Use it when |
|---|---|---|
| Cache aside | Look in the cache, else read and store | The normal choice |
| Write through | Write cache and database together | Reads directly after writes matter |
| Write behind | Write the cache now, database later | Losing a few writes is acceptable |
| HTTP / CDN cache | Copies near the user | Public or carefully keyed content |

| Term | In simple words | Say this in your prompt |
|---|---|---|
| TTL | How long a copy lives | "Give every cached value a lifetime and say how old it may be." |
| Invalidation | Removing wrong copies | "List every write that makes this cache wrong, and clear it after the commit." |
| Stampede | Everyone rebuilds an expired value | "Let one request rebuild it while others get the old value, and spread expiry times." |
| Negative cache | Remember "not found" | "Cache misses for a short time to stop repeated lookups." |
| Cache key | The name of the copy | "Include tenant, permission, language and version in the key when they change the answer." |

The product must still work, only slower, when the cache is empty.

## 7. Growing

Go down this list in order. Most products stop early.
1. Correct queries and indexes.
2. Limits, paging, less data.
3. A larger machine and a connection pool.
4. Cache for frequent reads.
5. Read replicas.
6. Move analytics and old data away.
7. Partition large tables.
8. Shard, or use a distributed database.

| Term | In simple words | Say this in your prompt |
|---|---|---|
| Replication | Copies on other machines | "Use replicas for reading. After a user saves, read from the primary so they see their change." |
| Replication lag | The copy is behind | "Show which screens accept old data and by how much. Alert on lag." |
| Failover | A copy takes over | "Describe failover: who decides, how long, and which confirmed data could be lost." |
| Partitioning | One table in parts, for example by month | "Partition by time, so old data is dropped by removing a part." |
| Sharding | Rows spread over several databases | "Choose a shard key that keeps one customer together, and show uneven load and cross-shard queries." |
| Quorum | Enough copies agree | "Explain the read and write quorum and what happens when one region is cut off." |
| CAP | During a network split, choose refusing or possibly old answers | "For each operation, say if it refuses or accepts old data when regions cannot talk." |
| Eventual consistency | Copies agree later | "Show what the user sees meanwhile and how conflicts are solved." |

### Analytics is a different job

| | Transactional (OLTP) | Analytical (OLAP) |
|---|---|---|
| Question | "Show order 42" | "Sales by month and region" |
| Rows touched | Few | Millions |
| Shape | Normalised | Facts and dimensions (star schema) |
| Freshness | Now | Minutes to a day |

Run heavy reports on a replica or warehouse. Define each number once: "active user" must mean the same in every report.

## 8. Changing structure and surviving accidents

**Expand and contract** without downtime: add the new form -> write both -> fill old rows in small groups -> compare -> read the new form -> stop writing the old -> remove it later.

| Term | In simple words | Say this in your prompt |
|---|---|---|
| Migration | A numbered change of structure | "Write the migration, the lock it takes, its time on [n] rows, and the way back." |
| Backfill | Fill old rows | "Backfill in small groups, continue after a stop, and report the number of rows." |
| Online index | Build without blocking writes | "Build the index without blocking writes, using the method of our database." |
| RPO | How much data may be lost | "Our RPO is [time]. Choose backup and log shipping that reach it." |
| RTO | How long recovery may take | "Our RTO is [time]. Write and rehearse the restore steps and measure them." |
| Point-in-time recovery | Return to a moment before the mistake | "Enable it and test a restore to five minutes before a wrong delete." |
| Offsite copy | A copy that the same accident cannot reach | "Keep an encrypted copy in another account that the app cannot delete." |

A replica is **not** a backup: a wrong delete is copied to it at once.

## 9. Typical failure cases

| What happened | Cause | Fix |
|---|---|---|
| A concert seat was sold twice | "Is it free?" and "sell it" were two steps | Unique rule on event and seat, one transaction |
| The app stopped during a small table change | The change waited for a lock, and all queries waited behind it | Lock timeout, online method, quiet time, small steps |
| Monthly sales were too high | A join with two child tables multiplied rows | Sum each child first, then join. Compare with a known total |
| All old invoices changed | They showed the current price | Store the price in the invoice line |
| Backup could not be restored | The key was only on the lost server | Restore test, key kept separately |
| Page 2 repeated items | Sorting by a field with equal values | Add the unique ID to the sort |
| New users vanished after sign-up | They were read from a replica that was behind | Read own writes from the primary |
| One customer slowed everyone | Shard by customer, one very large customer | Own shard or limits for large customers |

## Common mistakes
- Choosing a database because a famous company uses it.
- Five kinds of storage in a small product. Each needs backup, security and knowledge.
- Rules only in code, without unique and foreign keys.
- "No schema" understood as "no design". The shape still exists, only hidden in the code.
- Caching to hide a missing index.
- Sharding before trying a larger machine.
- Storing times without zone rules, and money as floating point.
- Keeping personal data forever because it might be useful.

## Ready prompts

```text
Design the data model for [product]. These sentences are true: [list].
Give me: entities, relations, invariants, unique rules, delete rules, states,
an ER diagram as text, and the indexes for these questions: [list].
Test the model with ugly real-life cases and show where it breaks.
```

```text
This query is slow: [query]. Database: [name]. Rows: [numbers].
Read the query plan first. Explain the cause in simple words, give the
smallest fix, show the plan before and after, and name the cost for writes.
```

```text
Change this structure without downtime or data loss: [old] to [new].
Table size: [rows]. Use expand and contract. Give each step, its locks,
how to check it, how to go back, and when the old part may be removed.
Do not run anything on the live database.
```

```text
Our data will grow to [size] with [reads and writes per second].
Find the first limit we will reach. Go through the growth list in order and
stop at the simplest step that is enough. Show the calculation.
```

```text
Which storage fits [use case]? List our access patterns and consistency needs.
Start with one relational database as the comparison. Recommend another kind
only for a need it cannot meet, and include running effort, cost and exit.
```
