# Security and privacy

Only test the user's own project, on this computer or a test copy.

## Decide first
- What would hurt if it were stolen, changed or deleted? Who might want it?
- Draw the lines where untrusted input enters: browser, files, links, webhooks, other services, AI answers.
- A table: role x action x whose data. Everything not listed is forbidden.
- Which personal data is really needed? Data you do not collect cannot leak.

## Follow the OWASP Top 10 (2025)

| Risk | In simple words | What to do |
|---|---|---|
| A01 Broken access control | Seeing or doing what is not allowed | Check on the server, for each record. Limit addresses the server fetches for users |
| A02 Misconfiguration | Unsafe settings | No default passwords, no debug mode live, closed storage, security headers, exact CORS list |
| A03 Supply chain | Bad or old packages | Few packages, check the exact name, lock file, audit, trusted build steps |
| A04 Cryptographic failures | Data readable by others | HTTPS everywhere, known libraries, secrets outside the code |
| A05 Injection | Input becomes a command | Parameters for SQL, escaped output, no shell commands built from input |
| A06 Insecure design | The idea itself is unsafe | Think about abuse before building: limits, approvals, spending caps |
| A07 Authentication failures | Pretending to be someone | Tested sign-in library or service, attempt limits, safe reset, sessions that end |
| A08 Integrity failures | Trusting changed data or updates | Check signatures, do not load unknown serialized objects |
| A09 Logging and alerting | Nobody notices | Record sign-ins, denials and admin actions, and tell somebody |
| A10 Exceptional conditions | Unsafe when something fails | On an error, refuse. Do not let it through. Undo half-done work |

## Build
- Passwords: hash with Argon2id through a known library (scrypt if not available, bcrypt mostly for older systems and with its 72-byte limit). Never encrypt or log them.
- Reset links: random, used once, short life, stored as a hash. Same answer whether or not the account exists.
- Session cookies: `HttpOnly`, `Secure`, `SameSite`. Protect cookie-based changes against cross-site requests. New session after sign-in. Sign-out also ends it on the server.
- Limits on sign-in, sign-up, reset, messages and everything that costs money.
- Uploads: size limit, check the real type, new random name, stored outside the web folder, private by default.
- Secrets: only in the host's settings or a git-ignored file. If one was ever committed or shown, deleting it is not enough. Replace it.
- Error pages without internal details.
- Privacy: say what is collected and why, let people see and delete their data, keep it only as long as needed, invented data in tests. Ask a professional about local law.

## Usual bugs
- Changing the number in the address shows another person's data.
- The admin button is hidden, but the admin address works for everyone.
- `role` or `price` accepted from the request.
- A secret in the frontend, in git history, in a log or in a screenshot.
- Redirect after sign-in to any address given in the link.
- Tokens that never end, or stay valid after a password change.

## Check
- Make users A and B. As A, try to read, change and delete B's things on every endpoint.
- Call each private and admin endpoint signed out and as a normal user.
- Put `<img src=x onerror=alert(1)>`, `' OR '1'='1` and `../../` in the fields, on your own test copy.
- Search code, git history and the built frontend for keys. Report the place, never the value.
- Run the package manager's audit. Look at whether each finding is reachable before changing versions.

This finds common mistakes. It is not a professional security test. For money, health or large amounts of personal data, recommend one.
