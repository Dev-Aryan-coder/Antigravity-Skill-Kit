# Payments, messages, files and other services

## For every service
- Official docs and library for the current version. Test mode first, with separate test keys.
- Put it behind one small part of your code, so it can be replaced and faked in tests.
- Time limit, limits of the plan, cost, and what the user sees when it is down.
- Store their ID with your record. Compare both sides regularly for important things.

## Payments
- Use the provider's own page or fields. Card numbers must never reach your server.
- The amount is calculated on the server. The payment counts only after the **signed message from the provider**, not after the "success" page.
- The same message can come twice. One order is paid only once.
- Plan every state: started, paid, failed, cancelled, waiting, refunded, partly refunded, disputed, subscription ended.
- Only test mode until the user decides. Going live is the user's step.

## Email and SMS
- Send in the background. A failed email must not undo the sign-up.
- Domain records (SPF, DKIM, DMARC), clear sender, unsubscribe link for marketing.
- Limits against abuse, because each message costs money. In development, print or catch them. Never send to real people.

## Files
- Size and type limits, progress, cancel, broken upload.
- Private files through short-lived links. Check permission each time.
- Large files go directly to storage. Remove files that belong to nothing.
- Pictures: rotate, resize, remove location data.
- Files you create (PDF, Word, Excel): open the result, try long text, other languages and no data. In CSV, text starting with `=`, `+`, `-` or `@` may run as a formula.

## Sign-in with other companies
- Exact return addresses, check `state`, use PKCE.
- What if the email already has an account? Join them only if the email is confirmed.
- What if the person removes access or has no email?

## Check
Success, refused, cancelled, page closed halfway, same event twice, late event, service down, wrong signature, limit reached.
