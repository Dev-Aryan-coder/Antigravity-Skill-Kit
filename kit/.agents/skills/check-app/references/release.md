# Release and running it

## Decide first
- Where it runs, what it costs, what free plans take away (sleep, limits, deleted data). Read the official page today.
- Separate development, test and live settings and data.
- Who has access to host, domain, database, store and email. Is the owner the user, not one developer's private account?

## Build
- One command to install, one to test, one to build. Written in the README and tried from a clean copy.
- Fixed versions: lock file, runtime version.
- Automatic checks for every change when the project is in git: lint or types, tests, build.
- A `.gitignore` before the first commit. `.env.example` with names only.
- HTTPS, own domain, correct redirect, 404 page, title and preview picture for shared links, icon.
- Version number, short list of changes, way back to the version before.
- Backup outside the host, on a schedule, tried by restoring.
- An outside check that it is up, error reports, cost alerts.

## Usual bugs
- Works locally, fails live: missing variable, wrong port, `localhost` in the code, files saved on a disk that is erased, upper and lower case in file names, development packages missing.
- The website is live but calls the old or local API. CORS allows only localhost.
- Build-time settings changed, but not built again.
- Direct links give 404. Old files stay in the cache.
- Migration runs at the same time on two servers.
- Email goes to spam because domain records are missing.
- A free database ends and all data is gone.

## Check
- In a private window and on a real phone, on the live address, with a test account.
- Wait until the host sleeps, then open it again. How long does it take?
- Look in the logs for errors and for private data.
- Try the way back once before you need it.

## For a live demo
- Wake the server 10 minutes before. Demo account ready and signed in. Realistic invented data.
- Practise the exact path twice. Keep a video and a local copy for bad internet.
- Turn off notifications, close private tabs, make the text larger.
