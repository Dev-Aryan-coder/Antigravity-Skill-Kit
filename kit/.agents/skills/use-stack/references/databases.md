# Pack: databases, data layers, ready backends

## Which one
| Need | Take |
|---|---|
| Nearly every product | PostgreSQL |
| Host or team already has it | MySQL or MariaDB, SQL Server |
| One program, phone, small site | SQLite |
| Documents of very different form, read as a whole | MongoDB |
| Short-lived data, counters, locks, queues | Redis or Valkey, beside the main database |
| Search with typing errors and ranking | First PostgreSQL text search, then OpenSearch, Meilisearch or Typesense |
| Similar meaning, for AI | pgvector first, a special store later |
| Measurements over time | Partitioned PostgreSQL or TimescaleDB, ClickHouse for very much |
| Sign-in, data, files without a server | Supabase or Firebase |

**Truth:** postgresql.org/docs (choose the version), dev.mysql.com/doc, sqlite.org/docs.html, mongodb.com/docs, redis.io/docs

## PostgreSQL
- Identity column or time-ordered UUID as key. `timestamptz` for moments, `numeric` or whole cents for money, `text` instead of guessed lengths.
- Rules in the database: not null, unique, foreign key, check. An index for foreign keys does not come by itself.
- Look with `explain (analyze, buffers)` and real amounts of data before adding an index.
- Large live tables: `create index concurrently`, new column without a rewrite, short `lock_timeout`, fill old rows in parts.
- Pages by "after this key" instead of large offsets.
- Counting stock: `update ... set n = n - 1 where id = $1 and n > 0` and check the number of rows.
- Many short connections need PgBouncer or the host's pooler. In transaction mode some session functions do not work.
- Backups count only after a restore has worked.

## MySQL
`utf8mb4`, InnoDB, strict mode. Case and accents may be equal in comparisons. Many table changes cannot be rolled back.

## SQLite
Foreign keys must be switched on per connection. WAL mode and a busy timeout. One writer at a time. Not on a network drive, and not on a host that deletes its files.

## MongoDB
Design by the questions the app asks. Together what is read together, but no list that grows for ever. Indexes for every frequent question, schema validation on. Never put request bodies directly into a filter: operators could be smuggled in.

## Redis
Every key has an end time or a reason. Data may disappear. `SCAN`, not `KEYS`. A lock needs an owner value and an end time.

## Data layers
| Tool | Watch out |
|---|---|
| Prisma | `migrate dev` only on your computer, `migrate deploy` live. Setup and imports changed in newer main versions. One client per process |
| Drizzle | Read the created SQL files. `push` is only for trying |
| TypeORM, Sequelize | Automatic synchronising never live |
| SQLAlchemy, Alembic | Use the style of version 2. Load relations on purpose |
| JPA, EF Core, Eloquent, ActiveRecord | See the pack of the language |

For all: look at the SQL, find one query per row, never build SQL from text, one tool alone changes tables.

## Supabase
**Truth:** supabase.com/docs. Local work with its command line and migration files, not by clicking live.
- Row level security **on for every table** in the public schema. Rules for reading, adding (`with check`), changing and deleting.
- The secret or service key ignores all rules. Only on a server. The publishable key is public.
- Views and functions can go around the rules. Check them. Storage needs its own rules.
- Test as user A, user B and stranger, through the real API.

## Firebase
**Truth:** firebase.google.com/docs, or the `google` server of `use-docs`
- Security rules are the only protection. Never "test mode" live. Test rules in the emulator.
- You pay per document read. A listener on a large list is expensive. Set a budget alarm: it warns but does not stop.
- Copy data on purpose for reading, and plan how copies are renewed.
- Admin rights in custom claims, set by a server.
