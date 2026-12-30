# 9. Languages, frameworks and tech stacks

A tech stack is the set of tools a product is built with. No stack is best for everything, and users never see it. Good stacks are boring, known by the team, maintained, and easy to hire or ask for help with. This chapter is a map: what each tool is for, when to avoid it, example stacks for many products, and how to make an AI work well even in a stack that nobody here knows. Tools change, so versions, prices and licences are left out. Ask the AI to read the current official page.

## 1. How to choose

**Method**
1. **Fixed points:** what exists already, what the platform requires, what the team knows, deadline, budget.
2. **Hard needs:** offline, real time, heavy calculation, data rules, target devices, expected load.
3. **Remove** every option that fails a hard need.
4. **Compare at most three** with the table below.
5. **Try the risky part** of the favourite in one or two days.
6. **Write the decision** with reason, rejected options and what would change your mind.

| Question | Why it matters |
|---|---|
| Can the team fix it at night? | Knowledge beats fashion |
| Is it maintained, with recent releases and security fixes? | Dead tools become risks |
| Are the official docs good? | People and AI depend on them |
| Are there mature libraries for our key needs? | Payments, sign-in, PDF, maps |
| How do we test, observe and deploy it? | Daily work, not the first demo |
| What does it cost now and at 100 times the use? | Surprises come late |
| How hard is it to leave? | Data export, own formats |
| Does the licence fit our business? | Some "open" licences have limits |

| Term | In simple words | Say this in your prompt |
|---|---|---|
| Boring technology | Known tools with known problems | "Prefer proven tools. Use at most one new technology, and only for a need you can name." |
| Lock-in | Leaving is expensive | "Show what we could not move, and keep that part behind one small interface." |
| Ecosystem | Libraries, tools, people | "Check that maintained libraries exist for these needs: [list]." |
| Runtime | The program that runs the code | "State the runtime version, and that our host supports it." |
| Framework | It calls your code and gives structure | "Follow the framework's official structure. Do not invent our own." |
| Library | Your code calls it | "Before adding a library, show size, maintenance, licence and a way without it." |
| Monorepo | Several parts in one repository | "Use a monorepo because client and server share types. Keep clear borders." |
| LTS | A version with long support | "Choose a version with long-term support, checked on the official release page." |
| ADR | A short record of one decision | "Write an ADR with context, decision, alternatives, consequences and review date." |

## 2. Languages

| Language | Strong for | Weak for |
|---|---|---|
| **TypeScript / JavaScript** | Web, servers with much waiting, extensions, one language everywhere | Heavy calculation, many small packages |
| **Python** | AI, data, scripts, teaching, fast start | Speed of pure Python, phone apps |
| **Java** | Large business systems, long life | More code for small tools |
| **Kotlin** | Android, modern JVM servers | Smaller community outside those |
| **C#** | Business apps, Windows, Unity games, web APIs | Fewer data science tools |
| **Go** | Network services, command-line tools, cloud tools | Rich domain models, user interfaces |
| **Rust** | Speed with memory safety, systems, WebAssembly | Learning time, quick experiments |
| **C / C++** | Devices, engines, drivers, existing code | Memory mistakes are security holes |
| **Swift** | Apple apps | Other platforms |
| **Dart** | Flutter apps | Little else |
| **PHP** | Websites, content systems, shared hosting | Long-running live connections |
| **Ruby** | Fast product building with Rails | Heavy calculation |
| **Elixir / Erlang** | Many live connections, high availability | Small hiring market |
| **Scala** | Data pipelines, functional JVM systems | Complexity for new teams |
| **R** | Statistics, research charts | General applications |
| **Julia** | Scientific calculation | General web products |
| **SQL** | Questions about data | Program flow |
| **Bash / PowerShell** | Short automation | More than about one page of logic |
| **Haskell, F#, OCaml, Clojure** | Rules that must be exact, expert teams | Hiring, beginners |
| **COBOL, ABAP, Apex, VBA** | Existing company systems | New independent products |
| **Solidity** | Smart contracts | Everything else |

| Term | In simple words | Say this in your prompt |
|---|---|---|
| Static types | Mistakes found before running | "Turn on strict type checking and do not silence errors with `any` or ignore comments." |
| Garbage collection | Memory is cleaned automatically | "Watch allocation in the hot path, because clean-up can cause pauses." |
| Ownership | Rust's rule for who frees memory | "Do not clone only to satisfy the compiler. Explain the ownership." |
| WebAssembly | Fast code in the browser and sandboxes | "Use it only for the measured heavy part, and count the cost of copying data." |
| Package manager | Installs and locks libraries | "Commit the lock file, and use the package manager this project already uses." |
| Linter / formatter | Finds bad patterns, fixes style | "Run the project's linter and formatter. Do not reformat unrelated files." |

## 3. Frameworks by purpose

### Web frontends

| Tool | Choose when | Avoid when |
|---|---|---|
| Plain HTML, CSS, little JS | Content, landing pages, small tools | Complex shared state |
| React | Large ecosystem, many developers | You want everything decided for you |
| Vue | Gentle learning, clear structure | The team already knows another one well |
| Angular | Large teams, strict common structure | Small sites |
| Svelte | Little code, small output | You need the largest ecosystem |
| Astro and static generators | Content sites with some interaction | App-like products |
| Next.js, Nuxt, SvelteKit, Remix-style | Server rendering, one full-stack app | Purely internal tool that needs no server rendering |
| htmx with server templates | Forms and tables, backend team | Rich offline interaction |

### Backends

| Tool | Choose when | Avoid when |
|---|---|---|
| Spring Boot (Java, Kotlin) | Long-lived business systems | A tiny service with one endpoint |
| ASP.NET Core (C#) | Fast APIs, Microsoft environment | The team has no .NET knowledge |
| Django (Python) | Admin area, accounts, database app quickly | Mainly live connections |
| FastAPI (Python) | Typed APIs around data or AI | You want a complete built-in admin and pages |
| Express, Fastify, Hono (JS/TS) | Small flexible services | You need strong given structure |
| NestJS (TS) | Structured larger TS backends | Very small apps |
| Laravel (PHP) | Complete product features quickly | Non-PHP team |
| Ruby on Rails | Fast product with conventions | Extreme calculation load |
| Go standard library or light router | Simple, fast services | Much generated admin work |
| Axum, Actix (Rust) | High load with tight resources | Unclear product, short deadline |
| Phoenix (Elixir) | Live features for many users | Nobody can maintain it |
| Backend as a service | Prototype or small team: sign-in, data, files ready | Complex rules, or leaving must be easy |

With a backend service, the **access rules in its console are your security**. Say: "Write and test the row or document rules as two different users before any screen."

### Other areas

| Area | Common choices | Remember |
|---|---|---|
| Mobile | Swift, Kotlin, Flutter, React Native | Chapter 8 |
| Desktop | Electron, Tauri, .NET, Qt | Chapter 8 |
| Games and 3D | Unity, Unreal, Godot, Three.js, Babylon.js | Prototype first |
| Data | pandas, Polars, DuckDB, Spark, dbt, Airflow, Dagster | Use Spark only when one machine is not enough |
| Machine learning | scikit-learn, PyTorch, JAX, gradient boosting libraries | Try the simple model first |
| AI apps | Provider's official SDK, small own loop, agent frameworks | Add a framework when your own code hurts |
| Automation | n8n, Zapier, Make, scripts | Move to code when rules get complex |
| Content systems | WordPress, headless CMS | Updates and plugins are security work |
| Shops | Hosted shop platform, open-source shop | Build your own only if selling is unusual |
| Infrastructure | Docker, Terraform or OpenTofu, Kubernetes | Most small products need no Kubernetes |
| Testing | JUnit, pytest, Vitest, Jest, xUnit, Playwright, k6 | Use the usual one of the stack |

## 4. Complete example stacks

These are starting points, not rules. If the team knows an equal tool, use that.

| Project | Simple, solid stack | Add only when needed |
|---|---|---|
| 1. Company or event site | Static generator, CDN host, form service | CMS |
| 2. Business web app | Full-stack TS or Django/Laravel/Rails, PostgreSQL, one host | Queue, cache |
| 3. SaaS for companies | React, typed API, PostgreSQL with tenant rules, job queue, payment provider | SSO, audit export, regions |
| 4. Online shop | Hosted shop platform | Own frontend, search |
| 5. Marketplace | Web app, PostgreSQL, search, payment provider with split payouts | Fraud checks, reviews team |
| 6. Phone app with accounts | Flutter or React Native, REST API, PostgreSQL, push | Offline sync |
| 7. Chat or live collaboration | Web client, WebSocket service, broker, PostgreSQL | CRDT library, search |
| 8. AI assistant over documents | Web app, server calling a model, PostgreSQL with vectors, object storage | Reranking, evaluation service |
| 9. AI agent for tasks | Official model SDK, small tool set, durable jobs, approval screen | Sandbox, several agents |
| 10. Data platform | Scheduled pipelines, object storage, warehouse, dbt, dashboard | Streaming |
| 11. Prediction service | Python training, tracked experiments, model behind an API | Feature store, GPU serving |
| 12. IoT monitoring | Firmware, MQTT broker, time-series store, dashboard, alerts | Edge calculation |
| 13. Learning platform | Web app, PostgreSQL, video service, payments | Live classes, certificates |
| 14. 2D or mobile game | Godot or Unity, local save | Accounts, server-side scores |
| 15. Command-line tool | Go, Rust, Python or Node, package release | Plugin system |
| 16. Editor or browser extension | TypeScript, official template, bundler | Small backend |
| 17. Internal company tool | Low-code tool or server-rendered app, SSO | Custom frontend |
| 18. Banking-like ledger | Java, Kotlin or C#, relational database, double entry, audit | Event log, separate services |

### A shape that fits most products

```
 web / mobile
      |
 [ one app: modules with clear borders ] ---> outside services
      |              |            |
  PostgreSQL     job worker   object storage
      |
  backups + monitoring
```

This **modular monolith** can serve a large business. Split a module into its own service when it needs its own team, release rhythm, load or security border.

## 5. What must fit together

| Check | Typical surprise |
|---|---|
| Framework and runtime version | The host offers an older runtime |
| Library and framework version | A plugin does not yet support the new major version |
| Processor type | A package has no build for ARM or for Windows |
| Serverless host | No long tasks, no local files, too many database connections |
| Edge runtime | Some normal server functions are missing |
| Licence | Copyleft or commercial limits in a closed product |
| Test and live | SQLite in tests, another database live |
| Module format | Mixed ES modules and CommonJS |
| Region | The service or model is not offered where the data must stay |
| Native modules | The computer needs a compiler to install |

| Term | In simple words | Say this in your prompt |
|---|---|---|
| Peer dependency | A library expects a partner in a certain version | "Read the peer requirements and find one set of versions that fits. Do not use force flags." |
| Semantic version | Major.minor.patch | "Allow patch updates, review minor ones, plan major ones." |
| Reproducible build | Same source, same result | "Pin runtime and dependencies, and build from a clean copy in CI." |
| Container | App with its environment | "Write a small multi-stage image, run as a normal user, without secrets inside." |
| Compatibility matrix | Table of what works with what | "Make the matrix from official pages before choosing versions, with links." |

## 6. Changing the stack

**First ask if you must.** Slow queries, missing tests and unclear rules move with you to the new stack. Good reasons: the tool is no longer supported, nobody can maintain it, a hard need cannot be met, or the cost is proven too high.

**Method: the strangler way**
1. Write tests around today's behaviour from the outside.
2. Put a router or interface in front.
3. Move one small, real part. Run old and new beside each other and compare.
4. Send a few users to it, then more. Keep the way back.
5. Remove the old part completely before starting the next.
6. Stop when the remaining old part causes no harm.

A **big rewrite** at once usually takes longer than planned, while the old product still needs work. Say: "Do not propose a full rewrite. Show me the first slice that gives value within two weeks."

When translating code to another language, move the **behaviour**, not the lines. Compare number types, rounding, text encoding, time zones, sort order, null rules and error handling, because languages differ there.

## 7. Working in a stack nobody here knows

An AI can write code in a rare or new stack that looks right and is invented. Use this order:

1. **Find the truth:** installed version, official docs for that version, one official example.
2. **Run the official example** unchanged. If it does not run, nothing built on it will.
3. **Learn by the smallest slice:** one screen or command, one stored value, one test.
4. **Write down the rules** of the stack in the project notes: folder structure, naming, errors, tests, commands.
5. **Check every function** in the docs or the installed source before using it.
6. **Let tools judge:** compiler, type checker, linter, tests. Small steps, each one run.
7. **Look for the stack's own dangers:** memory, threads, injection, default settings.

| Term | In simple words | Say this in your prompt |
|---|---|---|
| Idiomatic | As experienced people in this language write | "Write idiomatic [language]. Do not carry over habits from [other language]." |
| Hallucinated API | A function that does not exist | "Show me the doc page or source line for every library function you have not used in this project." |
| Minimal reproduction | The smallest program with the problem | "Make a minimal reproduction in an empty folder before changing our code." |
| Source reading | Look into the installed package | "Read the installed version's source or types, not your memory." |
| Spike | A short, throwaway test | "Make a spike of at most [hours] that answers: [question]. Throw it away afterwards." |

## 8. Typical failure cases

| What happened | Cause | Fix |
|---|---|---|
| Three months lost on infrastructure for 50 users | A large-company stack was copied | One app, one database, simple host |
| The AI's code used functions that did not exist | It mixed two major versions | State the version, read those docs, compile often |
| The app failed on the host only | It wrote files on a temporary disk | Object storage, read host limits first |
| Database connections ran out | Each serverless function opened its own | Connection pooler, or a normal long-running server |
| One helper package stopped the build | It was removed or broken | Lock file, internal mirror, fewer packages |
| Prices were off by one cent after migration | Different rounding rules | Same test data in old and new, exact decimals |
| Nobody could change the billing service | One person's favourite rare language | Team rule: at least two people can maintain each part |
| A quick prototype was open to everyone | Backend service with default test rules | Deny by default, test as two users |

## 9. Large organisations
- Offer a **paved road**: one or two supported stacks with templates, tests, logging and deployment ready. Other choices are possible, but the team carries the cost.
- Keep a list of components in every release (**SBOM**) and owners for each dependency.
- Decide centrally: identity, logging, API rules. Decide in the team: details inside a service.
- Mix languages for a reason: Python for models, Go or Java for services, TypeScript for screens is common. Six backend languages is a problem.
- Plan upgrades as normal yearly work, not as emergencies.

## Common mistakes
- Choosing by popularity charts or speed tests that do not look like your product.
- Adding tools before the problem exists: Kubernetes, microservices, event streams, several databases.
- Letting the AI choose a different library in every chat. Write the stack into the project notes.
- Mixing two ways of doing the same thing: two state tools, two date libraries, two test runners.
- Following an old tutorial with a new version.
- Building sign-in, payments or a shop from zero because the framework makes it look easy.
- Thinking that a new language will repair unclear requirements.

## Ready prompts

```text
Choose a stack for: [product]. Users: [number, where]. Must have: [needs].
We know: [skills]. Budget: [amount]. Deadline: [date].
Remove options that fail a must-have, then compare at most three by fit,
knowledge, cost, running effort, licence and exit. Check versions and limits
on official pages and give links. Recommend one and write an ADR.
```

```text
Work in this stack, which I do not know: [stack and version].
First read the official docs for exactly this version and run the official
example. Write the rules and commands into the project notes.
Then build only this slice: [slice]. After each step compile and test.
Show the source for every library function that is new in this project.
```

```text
Set up a new project with [stack]. Include: strict types or lint, formatter,
one unit test, one end-to-end test, settings from the environment, example
env file without values, git ignore, CI and a README with three commands.
Prove it from a clean copy. Add no feature and no unneeded library.
```

```text
Should we move from [old] to [new]? Problem today: [problem with numbers].
Check first if the problem can be fixed without moving. If not, plan slices
with old and new side by side, comparison tests, a way back after each slice,
and a point at which we may stop. No full rewrite.
```

```text
Check that these parts fit together: [runtime, framework, libraries, database,
host, processor]. Make a compatibility table from official sources with links.
Mark conflicts, unsupported versions and licence risks, then give me one
combination that works.
```
