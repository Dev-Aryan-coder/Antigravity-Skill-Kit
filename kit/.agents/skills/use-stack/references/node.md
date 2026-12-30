# Pack: Node.js and TypeScript servers, monorepos

## Which one
| Need | Take |
|---|---|
| Small API, team knows it | Express |
| Typed input and output, speed | Fastify |
| Edge or serverless, very small | Hono |
| Large team, strict structure | NestJS |
| Also Bun or Deno | Hono, or their own server. First check that every needed package runs there |

**Truth:** expressjs.com, fastify.dev, hono.dev, docs.nestjs.com, nodejs.org
**Start:** Hono `npm create hono@latest my-api -- --template nodejs`; NestJS `npx @nestjs/cli@latest new my-api --package-manager npm --strict`; Express and Fastify: `npm init`, then a small structure as below.

```
src/
  server.ts        start and stop only
  app.ts           builds the app, used by tests without a port
  config.ts        reads and checks all settings once at the start
  modules/orders/  routes, service (rules), repository (database), tests
```

## TypeScript
- `strict` on, also `noUncheckedIndexedAccess`. No `any`, use `unknown` and check.
- Types disappear at run time. Validate everything from outside: request, settings, other services, stored JSON.
- Choose one module system. With `nodenext`, relative imports need the `.js` ending. Follow the existing `tsconfig.json`.
- Check which test and lint tool the template uses now (Vitest or Jest, Oxlint or ESLint). Do not install the other one from habit.

## Rules that prevent the usual bugs
- Every promise is awaited or handled. An unhandled rejection stops the program.
- Express: check the major version. From 5 on, rejected promises reach the error handler, and wildcard routes are written differently.
- One error handler gives one error form. No stack trace to the user, but a request number in answer and log.
- Every outgoing call has a time limit. Repeat only calls that are safe to repeat.
- Do not block: no heavy calculation or `...Sync` calls in a request. Use a worker or a queue.
- Stop cleanly: on `SIGTERM` take no new requests, finish running ones, close the database.
- One database pool per process, not per request.
- NestJS: business rules in services, not controllers. Turn on the validation pipe with unknown fields refused. Request-scoped providers make everything above them request-scoped too.
- Fastify: a schema for the answer also removes fields that must not leave. Plugins are closed worlds: share with `fastify-plugin`.

## Security
Security headers, exact CORS list, size limits, rate limit on sign-in, parameterised queries, passwords with Argon2id or bcrypt. When behind a proxy, set the trust setting exactly, or client addresses can be faked. Fetching an address given by a user needs a block for internal addresses.

## Checks
Types, lint, tests with the app started in memory, tests with a real database in a container, `npm audit` read by a person, start from a clean `npm ci`.

## Live
Container with a small base image, normal user, `npm ci --omit=dev`, start `node dist/server.js` and not through npm, health address, logs as JSON to standard output.

## Monorepo
Use it when parts share types. pnpm workspaces or npm workspaces are enough at first. Add Turborepo or Nx when builds become slow. Each package declares its own dependencies. Apps may import packages, packages never import apps. Shared: types, validation, design parts. Not shared: business rules of one app.
