# Database and stored data

## Decide first
- List the things, what belongs to what (one-to-many, many-to-many), and what must be unique.
- The questions the screens will ask. They decide the indexes.
- What happens to children when the parent is deleted: block, delete too, or keep.
- Real deletion, or marking as deleted? Which history must be kept?
- For each important rule: can the database itself enforce it?

## Build
- Protect the data with the database: primary keys, `NOT NULL`, `UNIQUE`, foreign keys, `CHECK`. Code has bugs, and rules in the database still hold.
- Money as whole small units (paise, cents) or exact decimal, with the currency. Never floating point.
- Time in UTC with zone information. For birthdays and "the day in India", store a date and the zone rule.
- Things that change later (price, name, address) are copied into the order at the time of buying.
- Changes that belong together go in one transaction. Keep it short, and do not wait for outside services inside it.
- "Take one if any is left" is one conditional update, for example `UPDATE ... SET used = used + 1 WHERE used < limit`, then look at how many rows changed.
- Every change of structure is a numbered migration file in git. Never edit one that has already run.
- Always use parameters or the ORM for values. Never join text into SQL.
- Add indexes for columns used to join, filter and sort in real queries. Each index makes writing slower.
- Use a connection pool with a limit that the database allows.

## Usual bugs
- Duplicate accounts because of `A@x.com` and `a@x.com`, or a unique rule that exists only in code.
- Lost update: two people edit, and the last one wins silently. Use a version number.
- Automatic structure changes by the ORM in the live system.
- A migration that works on an empty database and fails on real data.
- Sorting without a unique second column, so items jump between pages.
- `NULL` behaves differently in comparisons, counts and unique rules.
- A test on SQLite or H2 passes, but the live PostgreSQL or MySQL behaves differently.
- Backups exist, but nobody ever restored one.

## Check
- Create, change and delete through the app, then look at the rows.
- Run migrations on an empty database and on a copy with old data.
- Put in 10,000 or more invented rows, and look at the query plan of slow pages.
- Kill the program in the middle of a change. Is everything saved, or nothing?
- Restore a backup into a second database and open the app with it.
