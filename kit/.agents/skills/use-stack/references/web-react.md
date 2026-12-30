# Pack: React with Vite, and Next.js

## Which one
| Need | Take |
|---|---|
| App behind a sign-in, separate backend exists | React + Vite |
| Public pages that search engines must read, or pages and server in one project | Next.js |
| Mostly text | Astro, see `references/web-content.md` |

## React + Vite
**Start:** `npm create vite@latest my-app -- --template react-ts --no-interactive`
**Truth:** react.dev, vite.dev

**Layout for a growing app**
```
src/
  app/         start, routes, providers
  features/    one folder per feature: page, parts, hooks, api calls, tests
  components/  shared visual parts without business rules
  lib/         api client, dates, money, validation
```
**Checks:** types (`tsc -b`), the linter from the template, `npm run build`, Vitest with Testing Library, Playwright for the main journey.

**Rules that prevent the usual bugs**
- Server data is not app state. Use a query library for loading, caching and retry, or a small hook that handles loading, error, empty and cancelled.
- An effect is for talking to something outside React. Do not calculate values or react to clicks in an effect.
- Clean up timers, listeners, subscriptions and requests. In development, strict mode runs effects twice to show missing clean-up.
- Keep state as low as possible. Put filters, tabs and page numbers in the address, so reload and sharing work.
- Keys come from the data, not from the array position, when the list can change.
- Forms: keep typed text after an error, block double sending, show errors beside the field.
- Do not add memoisation everywhere. Check first whether the React Compiler is on, and measure.

**Security:** everything beginning with `VITE_` is public. No secrets there. Avoid `dangerouslySetInnerHTML`. Sign-in cookie `HttpOnly` instead of a token in local storage when you control the backend.

**Live:** any static host. Send unknown addresses to `index.html`, or reload gives 404. Cache hashed files long, `index.html` never.

## Next.js
**Start:** `npx create-next-app@latest my-app --ts --app --eslint --tailwind --src-dir --yes`
**Truth:** the installed version brings its own guide in `node_modules/next/dist/docs/`. Read the matching page there first. Names for caching, request handling and settings changed between major versions, so old examples are often wrong.

**Rules that prevent the usual bugs**
- Components run on the server unless the file says `'use client'`. Put that line on small leaves, not on whole pages.
- A server action or route handler is a public address. Check sign-in, permission and input **inside each one**. A check in the layout or in the request middleware alone is not enough.
- Decide for every page: made at build time, per request, or cached for how long. Test it with `next build` and `next start`, because development mode caches differently.
- After a change, refresh the affected cache on purpose. Otherwise users see old data.
- `params`, `searchParams`, cookies and headers may be asynchronous. Follow the types of the installed version.
- Hydration error: server and browser produced different output. Usual causes are dates, random values, `window`, and wrong HTML nesting.
- Never send a whole database row to a client component. Choose the fields.
- Database access on serverless hosts needs connection pooling.

**Security:** only `NEXT_PUBLIC_` variables reach the browser, and they are public. Mark server-only modules as such.

**Live:** Vercel, or a Node.js container. For self-hosting check image handling, cache storage with several copies, and the health address.

## Works well with
TypeScript strict, Tailwind or CSS modules, an accessible component base, Zod-like validation shared with the server, PostgreSQL.
