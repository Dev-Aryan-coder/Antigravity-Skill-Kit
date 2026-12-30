# Any other stack, and whole combinations

## A stack without a pack
Works for every language and framework, also old, rare or brand-new ones. Do not write project code before step 4.

1. **What is installed?** Version of language, framework, tools. In an existing project read the lock file and the build file.
2. **Find the truth** with `use-docs`: official documentation **for this version**, the official example, the release notes of the last two main versions. If only unofficial pages exist, tell the user.
3. **Let the official tool create a project** in an empty folder. Look at every file. The template shows today's folders, test tool and settings better than memory.
4. **Prove the ground:** run it, run its test, build it. If the untouched example fails, repair the computer first.
5. **Write the project pack** `docs/STACK.md` with the form below. Every line comes from a page you opened or a command you ran.
6. **Smallest real slice:** one screen or command, one stored value, one error, one test. Then the plan.
7. **After every surprise** add one line under "Traps". Next time nobody makes the mistake again.

Say honestly: "I know this stack only a little, so I check each function in the documentation." When a function is not found there, it does not exist.

## Form for docs/STACK.md
```
# Stack
| Part | Tool | Version | Official page | Checked on |
|---|---|---|---|---|

## Commands (all were run)
Install, start, test one file, test all, lint, types, build, new migration

## Folders: what belongs where

## Our rules (at most 15)

## Traps in this version
| What looks right | What is right | Source |
|---|---|---|

## Not allowed
Old names, packages and patterns that must not come back
```

## Whole combinations that fit well
| Product | Combination | Decide early |
|---|---|---|
| Web product, one team | Next.js, PostgreSQL, Drizzle or Prisma | Host, sign-in, caching |
| Web product, Java team | React with Vite, Spring Boot, PostgreSQL, Flyway | Cookie or token, CORS, types from OpenAPI |
| Web product, C# team | React or Blazor, ASP.NET Core, PostgreSQL or SQL Server | Render mode, host |
| Web product, Python team | Django with templates and htmx, or FastAPI with React | Admin area needed? |
| Fast start for one person | Laravel or Rails with its own frontend way | Host with queue worker |
| Phone app with accounts | Flutter or Expo, one API, PostgreSQL | Old app versions, push, stores |
| Prototype in days | Next.js or Flutter with Supabase or Firebase | Access rules, cost, way out |
| Editor extension with website | TypeScript extension, React site, one API | Sign-in from the editor, old versions |
| AI over own documents | Next.js or FastAPI, PostgreSQL with pgvector, official model SDK | Evaluation cases, cost per question |
| Live and chat | Phoenix, or Node.js with WebSocket and Redis | Reconnecting, order of messages |
| Company tool | Low-code tool, Django admin or Razor Pages | Company sign-in |
| Many devices | ESP32, MQTT broker, time-series store, small dashboard | Key per device, updates |

## Do the parts fit together?
Before the first line of code, fill this from official pages, not memory:

| Pair | Question |
|---|---|
| Framework and language | Which language versions does this framework version support? |
| Framework and host | Does the host offer this runtime, long requests, WebSocket, disk? |
| Library and framework | Does the library name this main version as supported? |
| Driver, data layer and database | Same main version supported? |
| Client and server | Types shared by OpenAPI, GraphQL, tRPC or by hand? |
| Everything and licence | Allowed in a closed product? |

Take one **new** tool at most. The rest should be known and boring.

## Moving to another stack or main version
Use `change-safely`. One main version at a time, official migration guide open, automatic converters first, tests green between the steps, no new features in the same change.
