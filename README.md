# Antigravity Skill Kit

**Antigravity can write code. This kit teaches it how to work.**

Without it, the AI often starts at once, guesses, and says "Done!". With it, the AI plans first, opens the right instructions for each job, tests for real, and tells you honestly what is missing. It works for any project: frontend, backend, full stack, app, AI, game or script.

45 skills · 17 agents · 6 rules · 8 tools · a handbook. No account, no key.

## Start in one minute

You need [Node.js](https://nodejs.org) and git.

### Way 1: one line

Open a terminal **in your project folder** and run:

```bash
npx github:Dev-Aryan-coder/Antigravity-Skill-Kit .
```

The dot means "this folder". Then **reload Antigravity and start a new chat**, because rules are read at the start.

### Way 2: let Antigravity do it

Open your project in Antigravity, start a new chat, and paste this:

```text
Install the Antigravity Skill Kit in this project and follow it from now on.

1. Read https://github.com/Dev-Aryan-coder/Antigravity-Skill-Kit and tell me in two sentences what its install.cjs does.
2. Run in the main folder of this project: npx github:Dev-Aryan-coder/Antigravity-Skill-Kit .
3. Read every file in .agents/rules.
4. From now on follow the kit for every decision and every change. Open the fitting skill first and start each answer with "Kit: <skill>".

Tell me when it is ready, and which skill you would use for a new feature.
```

It asks for your permission before it runs a command.

### Way 3: by hand

```bash
git clone https://github.com/Dev-Aryan-coder/Antigravity-Skill-Kit.git
node Antigravity-Skill-Kit/install.cjs "/path/to/your-project"
```

### Does it work?

Ask: *"Which skill of the kit do you use when I ask for a new feature?"* It must answer with `Kit:` and name `build-feature` or `plan-feature`.

## A real before and after

One request, one real React website, the same Antigravity, once each on 30 December 2026: *"add a contact page with a form (name, email, message), link it in the menu. dont lose the text when i refresh the page. we have no server for it yet so just open the mail app"*. It could edit files but not run anything.

| | Without the kit | With the kit |
|---|---|---|
| The page, the menu link, the saved text | yes | yes |
| Very long message, which many mail apps cut off | not noticed, the page still says "ready to send" | limits the length and warns the visitor |
| The browser blocks saving | nothing is said | the page tells the visitor |
| "Your address is still empty" and "I could not test it" | both said | both said, as a list "What you still need to do" |

This is one example and no big test. Try the same with your own request, and tell us in an [issue](https://github.com/Dev-Aryan-coder/Antigravity-Skill-Kit/issues) what was different.

## It is always on

You do not have to remember any command. After the installation, the rule [kit-00-always](kit/.agents/rules/kit-00-always.md) is part of **every** chat in this project. For each decision and each change the AI must:

1. choose the fitting skill and open it, not work from memory
2. say which one it uses: `Kit: fix-bug`
3. check the real result before it says "done"
4. compare it with **every** wish you had, and name what is missing

### No shortcuts, and this one is checked

AIs like to take shortcuts: `// TODO`, `// ... rest of the code`, sample data, a button that does nothing. A rule alone does not stop that. So when the AI wants to say "Done!", a small program (`kit-finish`) reads **the code that it has just written**, and sends half-finished pieces back **once**:

```text
- src/Login.jsx:42 (left for later): `// TODO: check the password`
Finish each one properly now ... or say plainly what is missing.
```

In a live try Antigravity wrote *"Done! Shipping works."* It was sent back, and then said: *"What is missing: shipping rates for countries other than Germany and France."*

It uses no AI and no internet, and takes less than a second. It speaks up only about new code, never twice for one request, and not when the AI tells you openly that something is missing. We ran it over six well-known open-source projects: in 527,000 lines it would have spoken up at 125, and many of those are real TODOs. It finds typical shortcuts, not all of them. To switch it off, open `.agents/hooks.json` and add `"enabled": false,` inside `"kit-finish"`.

Only two things are stronger than the kit: **safety**, and **what you say yourself**.

**Honest:** a rule is an instruction, not a lock. In a very long chat an AI can forget it. You notice it at once, because the `Kit:` line is missing. Then write:

```text
Follow the kit. Which skill fits here? Open it and do this step again.
```

## Use it every day

Just say what you want, in simple words. Or call a skill yourself:

| You want | Type |
|---|---|
| Start a new project | `/start-project` and describe your idea |
| Add something | `/build-feature` |
| Repair something | `/fix-bug` |
| Know what a change can break | `/what-breaks` |
| Make it look better | `/polish-ui` |
| Check everything before going live | `/check-app` |
| Go on in a new chat | `/continue` |

The whole way from idea to live, with an example: **[HOW-TO-WORK.md](HOW-TO-WORK.md)**

## What the installer does

It copies files into the `.agents` folder of your project, and adds two small checks to `.agents/hooks.json` (dangerous commands, and shortcuts). It does not overwrite your files, and it keeps other hooks and skills, such as those of CodeRoof. It sends nothing and changes nothing outside of this project.

| Later | Add to the end of the command, for example `npx github:Dev-Aryan-coder/Antigravity-Skill-Kit . --update` |
|---|---|
| Get a newer version of the kit (changed files are saved as `.bak`) | `--update` |
| Remove the kit (files you edited stay) | `--remove` |

If you move or rename a project, run the installation again, because the safety check stores the full path. Working in a team? Commit the `.agents` folder, and everybody has the same rules.

**Together with [CodeRoof](https://github.com/Dev-Aryan-coder/CodeRoof):** the kit tells the AI how to work, and CodeRoof checks whether what it says is true.

## What is inside

**Rules**, always followed: **use this kit for every decision**, how to work, safety, how to write to you, and **think like an experienced partner**, which tells the AI to point out what you did not know to ask. UI rules are used for UI files.

**Skills**, chosen by Antigravity or started by you with `/name`:

| Step | Skill | Use it for |
|---|---|---|
| Think | `/start-project` | Any new idea: hidden needs, stack, design, phases |
| | `/plan-feature` | A large feature in an existing project |
| | `/understand-project` | Learning code you did not write |
| | `/use-stack` | The right pack for your technology: start, structure, traps, checks |
| | `/use-docs` | Reads current official documentation instead of remembering |
| | `/research-facts` | Correct prices, versions and comparisons |
| | `/complete-prompt` | Turning a rough idea into a complete prompt |
| | `/design-architecture` | Structure of large systems, with numbers |
| | `/threat-model` | How it could be misused, and the protection |
| | `/field-guide` | The knowledge library with 22 chapters |
| Large projects | `/continue` | New chat: where did we stop, and what is next? |
| | `/project-map` | `docs/MAP.md`: every page, API address, table and shared file |
| | `/connect-projects` | Website, backend and app in separate folders as one product |
| | `/what-breaks` | What a change can break, before you make it |
| | `/check-api` | Calls to API addresses that do not exist or use the wrong method |
| | `/check-health` | Secrets in git, missing tests, long files, unsafe packages, and the trend |
| | `/check-all` | Types, tests and builds of every part, in one table |
| Build | `/run-phase` | One phase, from start check to proof |
| | `/build-feature` | One feature completely |
| | `/polish-ui` | Better design without changing logic |
| | `/ready-parts` | Sign-in, payment, upload, search and more: use a proven part or build it? |
| | `/run-app` | Starts the real app and uses it like a person |
| | `/simplify-code` | Shorter, clearer code that does the same |
| | `/change-safely` | Upgrades, restructuring, database changes |
| | `/build-ai-feature` | AI chat, document search, agents, with evaluation |
| | `/go-cloud-native` | Containers, cloud, pipelines, monitoring, cost |
| | `/data-ml-project` | Analysis, dashboards, machine learning |
| | `/work-in-parallel` | A swarm: several agents for independent parts |
| Check | `/design-tests` | Test cases and edge cases, and proving the tests work |
| | `/verify-work` | Testing like a user |
| | `/fix-bug` | Finding the real cause, then fixing it |
| | `/bug-diary` | `docs/BUGS.md`, so the same mistake does not come back |
| | `/review-changes` | Finding bugs before you commit |
| | `/check-app` | Checking everything: UI, API, security, speed and more |
| | `/find-gaps` | What is missing compared with the plan |
| Finish | `/release-app` | Going live with a way back |
| | `/finish-and-report` | Final check and honest report |
| | `/grow-product` | Landing page, search engines, launch, analytics |
| | `/learn-by-building` | Learning, algorithms, interview practice |
| | `/make-documents` | Word, PowerPoint, Excel, PDF |
| | `/make-video` | Demo, tutorial or phone clip: voice, captions, slides and the real app |
| | `/make-charts` | Charts and dashboards that are clear and honest |
| | `/make-skill` | Your own new skills for repeated tasks |
| | `/project-notes` | Continuing in a new chat |
| | `/explain-simply` | Scripts, forms and explanations |

**Eleven area guides** in `kit/.agents/skills/check-app/references`: frontend, backend and API, database, security, reliability, performance, release, AI features, integrations (payments, email, files), apps and tools (phone, desktop, extension, game, command line), data and automation. Each says what to decide first, how to build, the usual bugs, and how to check.

**Sixteen stack packs** in `kit/.agents/skills/use-stack/references`:

| Area | Covered |
|---|---|
| Web | React, Vite, Next.js, Vue, Nuxt, Angular, Svelte, Astro, HTML, htmx, WordPress, shops |
| Server | Express, Fastify, Hono, NestJS, FastAPI, Django, Flask, Spring Boot, Quarkus, Ktor, ASP.NET Core, Go, Rust, Laravel, Symfony, Rails, Phoenix |
| Apps | Flutter, React Native, Expo, Android, iOS, Electron, Tauri, browser and editor extensions, command line |
| Data and AI | PostgreSQL, MySQL, SQLite, MongoDB, Redis, Supabase, Firebase, AI features, agents, MCP, machine learning |
| Other | Unity, Godot, Unreal, Three.js, C, C++, ESP32, Arduino, Solidity, Docker, GitHub Actions, Terraform, Kubernetes |
| **Anything else** | A method that learns an unknown stack from its official pages and writes a pack for your project |

The packs contain no version numbers on purpose, because those get old. The AI looks them up when it needs them.

**Knowledge library:** 22 chapters in `kit/.agents/skills/field-guide/references`, from prompts and architecture to cloud, AI, data, algorithms, security, marketing and business fields. You can read the same chapters as a book: [PDF](handbook/CODING-HANDBOOK.pdf) or [MD](handbook/CODING-HANDBOOK.md).

**Example:** [a large project planned with this kit](examples/blood-network/README.md), so you can see what a good plan looks like. And [a small video](examples/video/canteen-demo.mp4), with [its script](examples/video/video.json) written by Antigravity with `/make-video`.

**Seven templates** in `kit/.agents/skills/field-guide/templates`: architecture, decision, threat model, API, test plan, runbook and launch.

**Eight tools** in `kit/.agents/kit-tools` do the exact work. They are small Node.js programs, need no npm packages, and use no AI quota. Six work without internet. `docs.cjs` asks official documentation servers, and `versions.cjs` asks the public package registries. You can also run them yourself inside your project:

```powershell
node .agents/kit-tools/map.cjs --init "../website" "../backend"
```

Run that once if your product has several folders. Later use `map.cjs`, `impact.cjs [file or name]`, `api-check.cjs`, `check-all.cjs`, `health.cjs` and `video.cjs`. They read common stacks: Express, Next.js, NestJS, Spring Boot, FastAPI, Flask, .NET, Go, Laravel. `video.cjs` also needs Chrome or Edge and `ffmpeg`. `video.cjs ready` tells you what is missing. Field names inside the data are not compared by the tool. The skill compares them by reading.

**Seventeen agents** in `kit/.agents/agents`. Each starts with an empty head, does one job and brings back a short answer:

| Group | Agents | Changes files? |
|---|---|---|
| Fast helpers, on the cheaper model | `kit-scout` finds code, `kit-docs` reads documentation, `kit-runner` runs tests, `kit-writer` writes documents | Only `kit-writer` |
| Builders | `kit-frontend`, `kit-backend`, `kit-database` | Yes, only the files in their order |
| Video | `kit-video` films an approved script | Only in `docs/video` |
| Investigators | `kit-debugger`, `kit-performance` | No |
| Judges before building | `kit-product`, `kit-architect` | No |
| Judges after building | `kit-tester`, `kit-user`, `kit-security`, `kit-reviewer`, `kit-release` | No |

More agents are not always faster. The kit tells the AI to use at most three at once, and none for small tasks.

**Safety check:** asks you before `git push`, deleting folders, publishing, deploying or printing `.env`. It blocks force push and wiping a drive. It catches common accidents, not everything. If it ever blocks normal commands, open `.agents/hooks.json` and add `"enabled": false,` inside `"kit-guard"`.

## Good way to use it

**Start here: [HOW-TO-WORK.md](HOW-TO-WORK.md)**, one page for any project, with an example. In short:

1. `/start-project` and describe your idea in your own words. Read the plan and answer its questions.
2. "Start phase 1". Try the result yourself. Then "start phase 2", and so on.
3. When the chat gets long: `/project-notes`, then a new chat with `/continue`.
   In a big project also use `/what-breaks` before changing something shared, and `/check-all` after each phase.
4. When the phases are finished: `/find-gaps`, then `/check-app`, then `/release-app`.

**System prompt and project prompts: [MASTER-PROMPT.md](MASTER-PROMPT.md)**

Ready sentences to copy: [PROMPTS.md](PROMPTS.md)

## Official documentation inside Antigravity

The same Claude documentation server that Claude Code uses, and 13 more, are ready. They are public and need no login or key. Run this inside your project:

```powershell
node .agents/kit-tools/docs.cjs
```

It lists the servers and marks those that fit your project. Connect the ones you need, for example:

```powershell
node .agents/kit-tools/docs.cjs add claude microsoft
```

Then reload Antigravity. It asks you the first time it uses one. The setting is only for this project, in `.agents/mcp_config.json`. Without connecting, the AI can still ask single questions through the tool.

Your question goes to that company's server, so it must not contain secrets or private data. Context7 and DeepWiki are collections made by other companies, not official pages.

**Optional, browser control:** `mcp_config.example.json` also has **Playwright**. It downloads a program from the internet, so it is not connected for you. Copy the entry into `.agents/mcp_config.json` if you want it.

## Change or check the kit

To change the handbook, edit the chapters and run `python handbook/build.py`. Chapters and book then stay the same.

```powershell
node "C:\path\to\Antigravity-Skill-Kit\test.cjs"
```

This one checks the internet side: every documentation server, every package registry and every official page named in the packs. Run it every few months:

```powershell
node "C:\path\to\Antigravity-Skill-Kit\test-online.cjs"
node "C:\path\to\Antigravity-Skill-Kit\test-video.cjs"
```


How I think about building any software, how I make phases, and my recommendations: [HOW-I-BUILD-SOFTWARE.md](HOW-I-BUILD-SOFTWARE.md)

How to think about tests and edge cases, with a full example: [HOW-I-TEST.md](HOW-I-TEST.md)

## Help, ideas, license

Something is wrong, or a skill is missing? [Open an issue](https://github.com/Dev-Aryan-coder/Antigravity-Skill-Kit/issues). Want to help? [CONTRIBUTING.md](CONTRIBUTING.md) is short.

Open source, [MIT](LICENSE): use it, change it, share it, also at work. This is a community project and not made by Google.
