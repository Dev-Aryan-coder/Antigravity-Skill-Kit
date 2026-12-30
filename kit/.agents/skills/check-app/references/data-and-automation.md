# Scripts, data, machine learning, bots, scheduled jobs

## Scripts and automation
- Work on a copy. First only show what would change, then do it.
- Running twice gives the same result. After a stop it can continue.
- Do not hide errors. At the end print: read, changed, skipped, failed.
- Settings at the top or as arguments. No personal paths or secrets inside.

## Data processing
- Look at real rows before writing code: empty values, duplicates, several date formats, `1,00,000` and `1.000,00`, phone numbers and codes that lost their first zero, hidden spaces, encoding.
- Keep the original unchanged. Save each step separately.
- Check counts and sums after every step. After a join: did the number of rows grow unexpectedly?
- Unclear rows go into a separate file for a person. Do not drop them silently.
- Charts: start of the axis, units, period and source. A pattern is not proof of a cause.

## Machine learning
- First a simple rule as comparison. If the model is not clearly better, keep the rule.
- Split the data before any preparation. The same person or a later date must not appear on both sides (leakage).
- Choose the measure by the harm of mistakes. With 1% positive cases, 99% accuracy can mean nothing.
- Look at the mistakes for each group of people. Keep the final test data untouched until the end.
- Write down data, version, settings and random seed. Watch the results after release, because the world changes.

## Bots and collecting web data
- Use an official API if there is one. Read the terms and `robots.txt`, go slowly, take no private data, and do not go around blocks or CAPTCHAs.
- Pages change: check that the expected parts exist, and report instead of saving empty data.
- Chat bots: ignore own messages, repeated events, unknown commands, rate limits.

## Scheduled jobs
- One copy at a time, clear time zone, missed runs, a message when it fails **and** when it did not run at all.

## Check
- An empty file, one row, one million rows, a damaged row, a missing column.
- Compare 10 results by hand with the source.
- Stop it halfway and start it again. Run it twice.
