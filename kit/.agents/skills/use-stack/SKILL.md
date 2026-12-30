---
name: use-stack
description: Loads the right pack for a technology before code is written, with start commands, structure, typical mistakes and checks. Covers web, backend, mobile, desktop, extensions, databases, AI, data, games, devices and cloud, and has a method for any other stack. Use when choosing, starting or first touching a language or framework.
---

# Use a tech stack correctly

Training knowledge about frameworks is often one or two main versions old. Code then looks right and does not run. This skill prevents that.

## Every time
1. **Which stack and which version?** Look into the lock file, build file and existing code. In an existing project its way wins over the pack.
2. **Open only the packs you need:**

| Work with | Pack |
|---|---|
| React, Vite, Next.js | `references/web-react.md` |
| Vue, Nuxt, Angular, Svelte, SvelteKit | `references/web-vue-angular-svelte.md` |
| Astro, HTML, htmx, WordPress, shops | `references/web-content.md` |
| Node.js, TypeScript, Express, Fastify, Hono, NestJS, monorepo | `references/node.md` |
| Python, FastAPI, Django, Flask | `references/python.md` |
| Java, Kotlin, Spring Boot, Quarkus, Ktor | `references/java-kotlin.md` |
| C#, .NET, ASP.NET Core, Blazor, WPF, MAUI | `references/dotnet.md` |
| Go, Rust, command-line tools | `references/go-rust.md` |
| Laravel, Symfony, Rails, Phoenix | `references/php-ruby-elixir.md` |
| Flutter, React Native, Expo, Android, iOS | `references/mobile.md` |
| Electron, Tauri, browser and editor extensions | `references/desktop-extensions.md` |
| PostgreSQL, MySQL, SQLite, MongoDB, Redis, Prisma, Supabase, Firebase | `references/databases.md` |
| AI features, agents, MCP, machine learning, data | `references/ai-data.md` |
| Unity, Godot, Unreal, Three.js, C, C++, ESP32, Arduino, Solidity | `references/games-devices-chain.md` |
| Docker, GitHub Actions, Terraform, Kubernetes, hosting | `references/infra.md` |
| **Anything else**, or combining several | `references/any-stack.md` |

3. **Current versions:**
   ```
   node .agents/kit-tools/versions.cjs
   node .agents/kit-tools/versions.cjs npm:next pypi:django maven:org.postgresql:postgresql eol:nodejs
   ```
   The first compares this project with the newest versions. It sends package names to the public registries, nothing else. Choose supported versions that fit together, not simply the newest.
4. **Current way of writing:** for each function you are not sure about, and always for sign-in, payments, caching, AI and main-version changes, look it up with `use-docs`.
5. **New project:** start with the official create command, then read what it made. If it differs from the pack, **the template is right**. Notes for AI helpers inside the project (`AGENTS.md`) also count.
6. **Run the checks of the pack** after each step. For a green build use the production build too.

## Write it down
In a new or medium project save versions, commands, rules and traps in `docs/STACK.md`. The form is in `references/any-stack.md`. Later chats read that file first.

## If user and pack disagree
The user's known stack is usually the best one. Say what it makes harder, and go with it unless it cannot do the job. Never change the stack of a running project without a clear yes.
