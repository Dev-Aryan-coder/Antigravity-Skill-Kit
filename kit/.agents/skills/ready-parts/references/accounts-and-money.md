# Ready parts: accounts, permissions, money
The names are starting points, not a fixed list. Check maintenance, licence, price and the current way of use before choosing.

## Sign-in
| Situation | Candidates |
|---|---|
| Framework brings it | Django, Laravel, Rails, Spring Security, ASP.NET Core Identity |
| TypeScript app, own database | Better Auth. Auth.js (NextAuth) is now looked after by the same team: fine where it already runs, but check their advice before a new start |
| Little time, sign-in as a service | Clerk, Auth0, Supabase Auth, Firebase Authentication |
| Companies with their own sign-in | WorkOS, Keycloak, Microsoft Entra |

**Needs that are always forgotten:** forgotten password, confirm email, change email, sign out everywhere, delete account, two accounts with the same email, lost second factor.
**Traps:** the answer must not reveal whether an email exists. Limit attempts per account and per address. Reset links work once and end soon. Signing out must also end the session on the server. The permission check is still **your** work.

## Permissions
Start with a table: role, action, which records. A few checks in one file are enough for most products. For many rules: CASL, Casbin, policies of the framework, OpenFGA for sharing like in a document app.
**Traps:** hiding a button is not protection. Check the **owner of the record**, not only the role. A test for each row of the table, also for "must not".

## Payments
| Situation | Candidates |
|---|---|
| Most countries | Stripe, Adyen, PayPal |
| India, also UPI | Razorpay, Cashfree, PhonePe |
| Digital products, seller handles tax | Paddle, Lemon Squeezy, or a similar "merchant of record" |
| In a phone app | Purchase system of Apple and Google for digital goods. Read their current rules |

Use the payment page of the provider, so that card numbers never touch your server.
**Traps:** the order is paid only after the **signed message** of the provider, checked on the server. This message can come twice, late or in the wrong order. The price comes from your server. Money in whole small units. Plan: refund, failed renewal, dispute, invoice, change of plan in the middle of the month. Test cards and test keys only, until the user says yes.

## Limits of use and plans
One table with plan and limits, checked on the server in one place. Count in one database step, so that two requests at once do not pass. Decide what happens to existing data after a downgrade. Never delete it silently.

## Record of who did what
A table: who, what, which record, before and after, when, from where. Nobody can change it in the app. No passwords or keys inside. Needed for money, health, admin actions and company customers.

## Protection against misuse
Rate limits: `rate-limiter-flexible`, `express-rate-limit`, Bucket4j, slowapi, or the CDN. Robots: Cloudflare Turnstile, hCaptcha, only where it is needed. With several servers the counter must be shared.
