# Performance

## Order of work
1. Is it really slow, for whom, and doing what? **Measure** with realistic data.
2. Find the one slowest part. Usually it is a database query, a network call, a large picture or repeated work.
3. Change only that. Measure again in the same way. Keep the change only if the numbers are clearly better.

Do not make code harder to read for speed that nobody notices.

## Goals
- Web pages, for 75% of visits: LCP 2.5 s or less, INP 200 ms or less, CLS 0.1 or less.
- Answer to a click within about 0.1 s, even if it is only a sign that work has started. Show progress for work over about 1 s.
- Set your own numbers for the API, start time, memory and cost.

## Usual fixes, cheapest first
- **Database:** remove N+1, choose only needed columns, limit and page, add the right index, count less often.
- **Network:** fewer and parallel requests, compression, cache headers, server near the users.
- **Pictures:** right size and modern format, load later when below the fold, fixed width and height so the page does not jump.
- **JavaScript:** load per page, remove large packages, long lists show only visible rows, move heavy work away from the main thread.
- **Server:** slow work into the background, read large files in pieces, connection pool.
- **Cache last.** Before adding one, answer: when does it become wrong, who clears it, can it show one user's data to another?

## Check
- 100 times more data than in the demo. A middle-class phone and slow 4G.
- Many users at once, only against your own test system.
- Watch cost too: AI calls, storage, traffic.
- Report before and after with how it was measured. One run is not enough, so take the middle of several.
