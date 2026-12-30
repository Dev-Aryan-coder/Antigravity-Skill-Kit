# Pack: Docker, pipelines, hosting, Terraform, Kubernetes

**Truth:** docs.docker.com, docs.github.com/actions, developer.hashicorp.com/terraform, opentofu.org/docs, kubernetes.io/docs, and the `aws`, `microsoft`, `google` or `cloudflare` server of `use-docs`

## Which hosting
| Need | Take |
|---|---|
| Static site or frontend | Static host with CDN |
| App with server and database, small team | Platform host such as Render, Railway or Fly.io, or a small server with Docker Compose |
| Company already in a cloud | Its container service before Kubernetes |
| Many teams and services | Kubernetes, managed |

Free offers often sleep, delete data or limit time. Read the current price page, tell the user the monthly cost and set a budget alarm.

## Docker
```
FROM node:<version>-slim AS build
WORKDIR /app
COPY package*.json ./
RUN npm ci
COPY . .
RUN npm run build && npm prune --omit=dev

FROM node:<version>-slim
WORKDIR /app
ENV NODE_ENV=production
COPY --from=build --chown=node:node /app/node_modules ./node_modules
COPY --from=build --chown=node:node /app/dist ./dist
COPY --from=build /app/package.json ./
USER node
CMD ["node", "dist/server.js"]
```
- `.dockerignore` with `.git`, `node_modules`, `.env`. Copy the lock file first, so the cache works.
- No secret in `ARG`, `ENV` or a layer. It stays readable. Use secret mounts.
- Start form with brackets, so the stop signal arrives. Listen on `0.0.0.0`, not `localhost`.
- Fixed versions, never `latest`. Computers with ARM and servers with x86 need the right platform.
- Compose: `depends_on` with a health condition. Data in named volumes. `down -v` **deletes the data**.
**Checks:** build from zero, start, health address, stop within ten seconds, image scan.

## GitHub Actions
- `permissions: contents: read` at the top, more only for the job that needs it.
- Fix foreign actions to a commit, not to a movable tag.
- Never put a title, branch name or comment directly into `run:`. Pass it through `env:`.
- `pull_request_target` together with foreign code gives strangers your secrets.
- Sign in to the cloud with OIDC instead of stored keys.
- Same commands as on the computer. Cache packages, stop old runs, set a time limit.
- Build once and take the same file from test to live. Live needs an approval.

## Terraform or OpenTofu
- State in a shared, encrypted, locked place. Never in git. It contains secrets.
- Always read `plan`. "Destroy" or "replace" on a database: stop and ask the user.
- `prevent_destroy` for data. Separate state for test and live. Lock versions and commit the lock file.
- `for_each` instead of `count` for lists, or removing one item shifts all others.
**Checks:** `fmt -check`, `validate`, a security scan, `plan` in the pull request.

## Kubernetes
- Requests for processor and memory, limit for memory. Health checks: ready is not the same as alive, and alive must not test the database.
- At least two copies and a disruption budget. Stop cleanly: finish running requests after `SIGTERM`.
- Normal user, read-only file system, no extra rights, network rules.
- A `Secret` is only encoded, not encrypted. Use the cloud's vault.
- Changes through git (Argo CD or Flux) or Helm, not by hand.
**Checks:** `kubectl diff`, schema check, delete a pod while users click, roll back once.

## One small server
Updates automatic, sign-in only by key, firewall, Caddy or nginx with automatic certificates, app as a service or with Compose, backup to **another** place, disk and certificate watched.

## Before every release
Backup, migrations that fit the old **and** new program, a tried way back, someone who watches for 30 minutes. Use `release-app`.
