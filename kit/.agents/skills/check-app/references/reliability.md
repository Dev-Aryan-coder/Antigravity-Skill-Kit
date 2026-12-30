# Reliability

## Decide first
- For each outside part: what does the user see when it is slow, down or wrong? Which functions must still work?
- Which data may never be lost? When exactly may the user hear "saved"?
- What may happen twice, and what may happen never? In practice, assume that messages can arrive twice.

## Build
- A time limit on everything that waits. Repeat with growing waits and a maximum, only if repeating is safe.
- Save files by writing a temporary one and then renaming it, with a backup of the last good one.
- Background jobs: stored outside memory, safe to run twice, limited tries, then put aside and reported. One bad job must not stop the others.
- Scheduled jobs: only one copy at a time, decide what happens after a missed run, and write down the time zone.
- Live updates: reconnect, fetch what was missed, ignore repeated messages, handle changed order.
- Offline work: a clear sign, a queue on the device, and a rule for conflicts. Never lose the user's text silently.
- Stop cleanly: finish current work, save, close.
- Errors: catch them where you can do something useful. Otherwise let them reach one central place that logs them and shows a kind message.
- Logs answer: what happened, for whom (an ID, no private data), when, and why. Health address for the host.

## Usual bugs
- An empty `catch`. The program continues with wrong data.
- Endless repeating that makes a broken service worse.
- Works on the developer's computer because of a path, a setting, a time zone, upper and lower case in file names, or a file that is not in git.
- Memory grows because lists, listeners or caches are never cleaned.
- Works once, but not on the second run.
- A cache shows old data after a change, or one user's data to another.

## Check
- Turn off each outside service in turn. Slow it down by 10 seconds.
- Close the program in the middle, then start it again.
- Damage and empty the data file. Start with data from an older version.
- Send the same event twice and in the wrong order. Run two copies at once.
- Fresh copy in a new folder, using only the README: does it start?
- Let it run for a while and watch the memory.
