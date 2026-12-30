# 16. Data Science, Analytics and Data Engineering

Data work turns raw records into a decision somebody can trust. **Analytics** explains what happened, **data science** asks why and what may happen next, and **data engineering** brings clean data to the right place on time. Most errors are not in complicated formulas. They are wrong definitions, duplicated rows, missing groups and conclusions that go too far.

## The method

1. **Decision:** what will change because of the answer? If nothing, stop.
2. **Question:** one sentence with who, what, when and compared with what.
3. **Definitions:** what exactly counts as "active user" or "sale"?
4. **Data:** where does it come from, what does one row mean, what is missing?
5. **Check:** counts, duplicates, ranges, dates, sums against a trusted source.
6. **Explore:** distributions and groups before averages and models.
7. **Analyse** with the simplest method that answers the question.
8. **Attack your result:** which other explanation is possible?
9. **Tell it:** answer first, then proof, uncertainty and advice.
10. **Save it** so that another person gets the same numbers.

| Term | In simple words | Say this in your prompt |
|---|---|---|
| Grain | What one row stands for | "State the grain of every table, such as one row per order line, before joining anything." |
| Metric definition | The exact rule for a number | "Define the metric with formula, filters, time zone, owner and examples of what is not counted." |
| Exploratory analysis | A first look without a fixed answer | "Show size, missing values, duplicates, ranges and distributions, and list surprises before any conclusion." |
| Cohort | A group that started together | "Group users by first month and show how many return in each later month." |
| Segment | A part of the users | "Split the result by country, device and new or old customer, with the size of each group." |
| Funnel | Steps people pass through | "Show each step, the loss between steps, and the allowed time between them." |
| Outlier | A very unusual value | "Do not delete outliers automatically. Check if they are errors, and show the result with and without them." |

## Cleaning data

| Problem | Example | What to do |
|---|---|---|
| Hidden missing values | `0`, `-1`, `N/A`, `1900-01-01` | Turn them into real missing values, and count them |
| Different units | grams and kilograms | One unit, keep the original column |
| Names | "Mumbai", "Bombay", "mumbai " | A mapping table that people can review |
| Dates | `03/04` can be March or April | Find the source rule, use the ISO form |
| Duplicates | The same order sent twice | Define what "same" means, keep the newest, count the removed |
| Changed meaning | "status 3" changed last year | Ask the owner, write a rule with dates |
| Text encoding | Broken letters | Read with the correct encoding, do not repair by hand |

**Missing values have reasons.** If rich customers leave the income field empty more often, deleting these rows changes the answer. Always compare rows with and without the value.

## SQL for analysis

| Term | In simple words | Say this in your prompt |
|---|---|---|
| CTE (`WITH`) | A named step in a query | "Write the query as small named steps and show the row count after each one." |
| Window function | A calculation over neighbouring rows that keeps all rows | "Use a window function for running total, rank and difference from the previous month." |
| Fan-out | A join creates extra rows | "Before each join, check that the key is unique on one side. Compare the sums before and after." |
| Anti join | Rows without a partner | "Find customers without an order using NOT EXISTS, and explain how NULL is handled." |
| Conditional sum | Counting only some rows | "Calculate all statuses in one pass with conditional aggregation." |
| Partition | Data stored by day or month | "Filter on the partition column so that the query does not read the whole table." |

This pattern gives the newest row for each customer. It works in most modern databases:

```sql
WITH ranked AS (
  SELECT o.*,
         ROW_NUMBER() OVER (
           PARTITION BY customer_id
           ORDER BY created_at DESC, order_id DESC
         ) AS rn
  FROM orders o
)
SELECT * FROM ranked WHERE rn = 1;
```

Three traps: `COUNT(column)` does not count empty values. A filter on the right table in `WHERE` turns a `LEFT JOIN` into an inner join. An average of averages is wrong when the groups have different sizes.

## Statistics that you really need

| Term | In simple words | Say this in your prompt |
|---|---|---|
| Median | The middle value | "Show median and percentiles next to the average, because incomes and waiting times are not even." |
| Standard deviation | How far values are spread | "Show the spread, and use quartiles if the distribution has a long tail." |
| Distribution | How often each value appears | "Draw a histogram for each group before choosing a test." |
| Sample | The part you measured | "Explain who is missing from this sample and how that can change the answer." |
| Confidence interval | A range from a method that catches the true value in, for example, 95% of repeated samples | "Give the effect with a 95% confidence interval, not only the p-value." |
| p-value | How surprising the data would be if there were no effect | "Explain the p-value correctly. It is not the probability that the idea is true." |
| Effect size | How big the difference is | "Say if the difference is big enough to matter for the business." |
| Power | The chance to find a real effect | "Calculate the needed sample size for the smallest effect that would change our decision." |
| Multiple testing | Many tests give false hits by luck | "We test 20 segments. Correct for this and mark them as exploration." |
| Bayesian analysis | Updates a belief with data | "Show the starting assumption, and how the result changes with another sensible one." |

### Which test?

| Question | Common start | Watch for |
|---|---|---|
| Two averages, separate groups | Welch's t-test | Strong outliers, very small groups |
| Before and after, same people | Paired test | Use the difference for each person |
| Two percentages | Two-proportion test | Small counts: Fisher's exact test |
| Three or more averages | ANOVA, then corrected pairs | Not many separate t-tests |
| Groups in categories | Chi-square test | Very small expected counts |
| Unusual shape or statistic | Bootstrap or permutation test | Rows must be independent |
| Several influences at once | Regression | Hidden causes, copied variables |

Rows are often **not independent**: 1,000 clicks from 20 people are closer to 20 observations than to 1,000.

## Cause or only together?

Ice cream sales and drowning rise together. Heat causes both. Ask before every "because":

- Could a third thing cause both (confounder)?
- Could the direction be the other way?
- Did we only look at survivors, such as customers who stayed?
- Did we choose the start and end dates because they look good?
- Does the result turn around inside the groups (Simpson's paradox)?

| Way to find causes | Choose when | Main condition |
|---|---|---|
| Random experiment | You can give the change to random users | Groups do not influence each other |
| Difference in differences | One region changed, another did not | Both would have moved in the same way without it |
| Regression discontinuity | A fixed border decides, such as a score of 60 | People cannot steer exactly around it |
| Matching or adjustment | Only old data exists | All important influences were measured |

Without one of these, write "is connected with", not "leads to".

## A/B tests

1. Write the idea: "If we [change], [metric] rises, because [reason]".
2. Choose **one** main metric, and guard metrics such as errors, speed, refunds and cancellations.
3. Choose the smallest effect worth having. Calculate the sample size and run time.
4. Decide what is randomised: user, company, class. One person must always see the same version.
5. Test the setup with A against A.
6. Run full weeks. Do not stop at the first good day, unless you planned a method for early looks.
7. Check that the groups have the planned sizes (sample ratio mismatch). If not, find the bug before reading the result.
8. Decide with effect, uncertainty, guard metrics and cost.

| Term | In simple words | Say this in your prompt |
|---|---|---|
| Guard metric | Something that must not get worse | "Stop the test if errors or refunds rise above [limit]." |
| Novelty effect | New things get clicks for a short time | "Compare the first week with later weeks." |
| Interference | Groups influence each other | "Randomise by [region or team], because users share the same stock or chat." |
| Holdout | A group that never gets changes | "Keep a small group without all new features to measure the total effect." |

With few users, do not force an A/B test. Talk to five users, watch them, or compare before and after with honest words.

## Charts and dashboards

| You want to show | Use | Avoid |
|---|---|---|
| Change over time | Line | Pie charts for each month |
| Compare groups | Sorted bars from zero | 3D and cut bars |
| Share of a whole | Stacked bar, few parts | Pie with more than about five parts |
| Connection of two numbers | Scatter plot | Two different y-axes |
| Distribution | Histogram, box plot | Only the average |
| Exact values | Table | A chart with 40 labels |

| Term | In simple words | Say this in your prompt |
|---|---|---|
| KPI | A number that shows if a goal is reached | "For each KPI give goal, owner, formula, update time and the action when it is red." |
| North star metric | The main sign of value for users | "Suggest one that measures value received, not only clicks, plus 3 to 5 numbers that drive it." |
| Vanity metric | Looks good, changes nothing | "Replace total sign-ups with active users per week and returning users." |
| Leading indicator | An early sign | "Pair each result number with an early number the team can influence this week." |
| Drill-down | From total to detail | "Let me click a number and see the rows behind it, with the same filters." |

A useful dashboard answers one role's questions. Put the most important number top left, always with a comparison, the date of the last update and the definition. Use colour only for meaning, and never red and green alone. Remove charts that nobody used in the last months.

**Write the title as the message:** "Repeat orders fell 12% after the delivery fee" is better than "Repeat orders by month".

## Data engineering

```
 Sources  ->  Raw      ->  Clean       ->  Business tables  ->  Users
 apps         copy,        types,          facts +              dashboard
 files        never        duplicates,     dimensions,          model
 APIs         changed      names           metrics              export
              |___________ tests + lineage + owner ____________|
```

| Term | In simple words | Say this in your prompt |
|---|---|---|
| ETL | Change the data, then load it | "Use ETL, because private fields must be removed before storage." |
| ELT | Load first, change inside the warehouse | "Keep raw data unchanged and build clean tables with versioned SQL." |
| Data warehouse | Tables made for analysis | "Design facts and dimensions for these business questions: [questions]." |
| Data lake | Cheap storage for all kinds of files | "Define folders, formats, owner, access and deletion, so that it does not become a swamp." |
| Lakehouse | Table rules and transactions on lake files | "Explain which open table format fits our tools, and how old files are cleaned." |
| Star schema | One table of events, tables of descriptions around it | "Create a sales fact at order line level with customer, product and date dimensions." |
| Slowly changing dimension | Keeps old descriptions | "Keep history with valid-from and valid-to, so old sales stay in the old region." |
| Change data capture | Reads changes from the database log | "Copy changes with CDC, including deletions, order and repeated events." |
| Backfill | Calculating old days again | "Make each run work for one date, safe to repeat, and test a backfill of 90 days." |
| Orchestration | Starts steps in the right order | "Build the pipeline as a graph with retries, time limits, alerts and an owner." |

### Batch or stream?

| Choose | When | Avoid when |
|---|---|---|
| Batch, daily or hourly | Reports, bills, most analysis | Reaction in seconds is needed |
| Micro-batch | Fresh within minutes is enough | |
| Stream | Fraud, machines, live prices | Nobody acts on it at once |

In streams, separate **event time** (when it happened) from **processing time** (when it arrived). Define how long you wait for late events, and how results are corrected. "Exactly once" usually means at least once plus safe repetition in your own tables, so test it.

### Where to store and calculate

| Size and need | Sensible start |
|---|---|
| Fits in memory | Python or R, or SQL on local files |
| Many users, shared numbers | The existing relational database or a small warehouse |
| Large tables, many analysts | Column-based warehouse |
| Very large or many file types | Lake or lakehouse with distributed processing |

A cluster for data that fits on a laptop costs money and time, and gives nothing back.

## Trust: quality, lineage, governance

| Term | In simple words | Say this in your prompt |
|---|---|---|
| Data test | An automatic check | "Test unique keys, missing values, allowed values, freshness, row count and sums against the source." |
| Data contract | A promise by the producer | "Agree on fields, meaning, change notice and owner. Block breaking changes before release." |
| Freshness | How old the data is | "Show the update time and alert when the table is later than [time]." |
| Lineage | Where a number comes from | "Show the path from source to dashboard, and list what breaks if this column changes." |
| Catalogue | A searchable list of tables | "Document purpose, grain, owner, private fields and an example query for each table." |
| Pseudonymisation | Names replaced by codes | "Replace IDs with keyed codes and keep the key separate. Treat the data as still personal." |
| Row-level security | People see only their rows | "Apply access in the data layer, not only in the dashboard filter." |
| Retention | How long data is kept | "Delete or combine personal data after [period], also in copies and backups by our rule." |

Removing names is not enough. Birthday, place and gender together can identify a person. Hide very small groups in public reports.

## From notebook to production

1. Restart the notebook and run it from top to bottom. It must work.
2. Move functions into files, with settings outside.
3. Add small test data and tests for the important rules.
4. Make each run repeatable for one date.
5. Fix library versions. Save code version and data version with the result.
6. Add logs, checks, alerts and an owner.
7. Let another person run it with only the README.

### Large companies
- **Two teams, two revenue numbers.** Use one shared definition (semantic layer) with an owner. Do not solve it with a third dashboard.
- **Central team is too slow.** Let business teams own their data as a product, with shared rules and a common platform. This needs mature teams.
- **Costs explode.** Show cost by team and query, partition large tables, stop unused jobs, prepare popular summaries.
- **Many countries.** Currency rate date, local holidays, time zones, and laws about where data may be stored.
- **A wrong number was published.** Correct it openly: what was wrong, since when, which decisions used it, and what prevents it next time.

## Typical failure cases

| Case | Cause | Fix |
|---|---|---|
| Revenue doubled overnight | Join with a table that had two rows per order | Test the key, compare sums after every join |
| Conversion looks better, sales are the same | Bots were removed only in the new period | Use the same rules for both periods |
| Average delivery is 2 days, customers complain | Open and lost orders are not in the data | Count them, show the slowest 10% |
| The dashboard is one day behind for some users | Mixed time zones | Store UTC, define the business day |
| A test "wins" and nothing improves | Stopped early, many metrics | One main metric, planned length |

## Common mistakes

- Starting with the chart, before the question.
- Averages without group size and spread.
- "Significant" used as a word for "important".
- Changing data by hand in a spreadsheet without a record.
- Hiding missing or removed rows.
- Mixing facts, estimates and opinions in one sentence.
- A pipeline that ends "green" with an empty table.
- Collecting everything, because it may be useful one day.

## Ready prompts

**Analyse a file**
```text
Analyse [file] to help me decide [decision]. First tell me what one row means, and show missing values, duplicates, strange values and possible errors. Wait with conclusions until the checks are done. Then give the answer first, three charts at most, the uncertainty, other explanations, and what the data cannot tell. Keep the original file unchanged.
```
**Write safe SQL**
```text
Write SQL for [database] that answers: [question]. Tables and columns: [schema]. State the grain and definitions first. Use named steps, show how to check each join for extra rows, handle empty values and time zone [zone], and give me two small checks that prove the total.
```
**Plan an A/B test**
```text
Plan an A/B test for [change]. We have about [number] users per week and the current rate is [rate]. Define idea, main metric, guard metrics, smallest useful effect, sample size, run time, random unit and stop rules. Tell me honestly if we have too few users, and what to do instead.
```
**Build a pipeline**
```text
Design a data pipeline from [sources] to [tables or dashboard], fresh every [time]. Compare batch and stream. Include raw storage, clean tables, repeat-safe runs, late data, backfill, tests, alerts, access rights, private data, cost and lineage. Start with one source and one table that work completely.
```
**Attack a conclusion**
```text
Here is my conclusion: [conclusion], and how I got it: [method]. Be a strict reviewer. Check definitions, sample, missing groups, time period, independence, hidden causes and many tests. Tell me the strongest sentence that the data really supports.
```
