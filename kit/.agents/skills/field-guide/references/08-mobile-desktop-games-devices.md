# 8. Mobile, desktop, games and devices

Not all software lives in a browser. Phones stop your app without asking, desktops have many versions and permissions, games must draw a picture many times each second, and devices can lose power or move real things. This chapter explains what is special about each world and how to say it in a prompt. Store rules, prices and system requirements change often, so always ask the AI to read the current official page.

## 1. Which form should the product have?

| Form | Choose it when | Avoid it when |
|---|---|---|
| **Website** | People find it by link or search, and use it sometimes | You need deep device access or long offline work |
| **Installable web app (PWA)** | One codebase, simple offline use, quick updates | The key feature is not supported by every target browser |
| **Cross-platform app** | One team, two phone systems, normal screens and features | Heavy graphics or the newest system features from day one |
| **Native app** | Best performance, widgets, watch, camera, background work | Small budget and simple forms |
| **Desktop app** | Local files, long sessions, special hardware, offline | Users only fill in forms |
| **Browser extension** | It improves pages the user already visits | It needs access to everything for a small benefit |
| **Editor extension** | It helps inside the tool developers use | Its key function is not offered by the editor's API |
| **Command-line tool** | Developers, automation, servers | Ordinary users |
| **Chat bot** | People already live in that chat app | The task needs comparing, tables or careful editing |

**First question for every platform:** does it officially allow the one function the idea depends on? Prove that with a tiny test before any design.

## 2. Mobile

### Native or cross-platform

| Approach | Strength | Weakness |
|---|---|---|
| Swift / SwiftUI, Kotlin / Compose | Full access, best fit with the system | Two codebases, two skills |
| Flutter | One look and one codebase, smooth own drawing | Dart language, own widgets instead of system ones |
| React Native | Uses React knowledge, real system parts | Native modules and upgrades need care |
| Kotlin Multiplatform | Shared logic with native screens | Needs native knowledge |
| Web app in a shell | Fast from an existing website | Feels weaker, and stores may refuse a mere website |

| Term | In simple words | Say this in your prompt |
|---|---|---|
| Lifecycle | Started, visible, in background, killed | "Save state when the app goes to the background, and restore the same screen after the system kills it." |
| Process death | The system removes the app to free memory | "Test process death on every form. No typed text may be lost." |
| Deep link | An address that opens a screen inside the app | "Support verified links, also when signed out and when the app is not installed." |
| Safe area | Space not covered by notch, bars or keyboard | "Respect safe areas and the keyboard on small and large phones." |
| Runtime permission | Asking at the moment of need | "Ask for the camera only when the user taps Scan. Explain why, and offer another way after a no." |
| Background limits | The system stops work to save battery | "Use the official background task system, and assume that work may run late or not at all." |
| Push notification | A message through the system's service | "Treat push as a hint. Load the truth from the server, handle expired tokens, and ask permission after showing the benefit." |
| Secure storage | System-protected place for secrets | "Store tokens in the system's secure storage, not in ordinary preferences." |
| App size | What people download | "Report the size, find the largest parts, and remove what is unused." |
| Over-the-air update | Change part of the app without the store | "Use it only within store rules, and never send code that does not match the installed native part." |
| Forced update | Block versions that are too old | "Add a server-side minimum version from the first release, with a kind message." |
| Crash-free rate | Share of sessions without a crash | "Measure it for each version and stop a rollout when it drops." |

### Offline and sync

```
screen <-> local database <-> outbox of changes -> server
                   ^                                  |
                   +------- changes since cursor -----+
```

**Method**
1. Decide which data must be available offline, and how old it may be.
2. The screen always reads the local database, never the network directly.
3. Every change goes to the local database and an **outbox** in one transaction, with an ID made on the device.
4. Send in order, repeat safely, and mark each change as waiting, sent or refused.
5. Fetch the server's changes since the last **cursor**, including deletions.
6. Choose a conflict rule for each kind of data.

| Conflict rule | Good for | Danger |
|---|---|---|
| Last change wins | Settings, position | Silent loss, wrong device clocks |
| Server refuses old version | Bookings, stock | The user must decide |
| Merge by field | Profiles, forms | Fields that depend on each other |
| Keep both | Notes, documents | Clean-up work |
| Only add entries | Payments, measurements | More data, needs a calculated total |
| CRDT | Shared text and drawings | Complexity and history size |

| Term | In simple words | Say this in your prompt |
|---|---|---|
| Tombstone | A mark that says "deleted" | "Send deletions as tombstones and keep them longer than the longest offline time." |
| Optimistic UI | Show success before the server agrees | "Show the change as pending and return clearly if the server refuses." |
| Schema on device | Old apps keep old local data | "Test local migration from every version that is still in use." |
| Clock skew | Device time is wrong | "Do not use the device clock to decide which change is newer." |

### Stores

Before the first line of code, ask the AI to read the current official rules on: payments for digital goods, account deletion, privacy declarations, content for children, review of sign-in, background location, and target system version. Prepare early: developer account, signing key backup, screenshots, privacy page, and a demo account for the reviewer. Use a **staged rollout**: a small share of users first, then more.

## 3. Desktop

| Choice | Choose it when | Avoid it when |
|---|---|---|
| Electron | Web team, same look everywhere, rich ecosystem | Small size and low memory are essential |
| Tauri or similar | Web screen with a small native core | The team cannot maintain the native part or test each system's web view |
| .NET (WPF, WinUI, Avalonia, MAUI) | Business tools, mainly Windows | Web-only team |
| Swift / AppKit, SwiftUI | A true Mac product | Several systems |
| Qt | Professional tools, C++ or Python, devices | Simple forms. Check the licence |
| Java / Kotlin desktop | Existing JVM knowledge | Smallest install size |

| Term | In simple words | Say this in your prompt |
|---|---|---|
| Code signing | Proof of who made the program | "Plan signing for each system, and explain what users see without it." |
| Auto-update | The app replaces itself | "Accept only signed updates, support going back, and never update during unsaved work." |
| IPC bridge | The channel between page and system | "Expose a few typed functions to the page, check every argument, and turn off direct system access." |
| Single instance | A second start opens the first window | "Pass opened files to the running instance." |
| User data folder | The correct place for settings | "Use the system's user folders, and never write beside the program." |
| Atomic save | A crash cannot leave half a file | "Write to a temporary file, flush, then replace. Keep the last good version." |
| File watcher | Notice changes made by others | "Handle duplicate, missing and own events, and check the content before reacting." |
| High DPI | Different scaling on each screen | "Test moving the window between screens with different scaling." |

## 4. Extensions

| Term | In simple words | Say this in your prompt |
|---|---|---|
| Manifest | What the extension is and may do | "Request the smallest permissions and explain each in one sentence." |
| Content script | Code inside a web page | "Treat the page as hostile. Validate messages and keep secrets out of the page." |
| Service worker | Background code that can be stopped any time | "Keep no important state in memory. Store it and continue after a restart." |
| Activation event | When an editor starts the extension | "Activate only when needed and measure the start time." |
| Webview | A web page inside the editor | "Set a strict content policy, use the theme's colours, and validate every message." |
| Workspace trust | Is this folder safe to run? | "Do not run code or read commands from an untrusted folder." |
| Selector drift | The website changes its structure | "Detect missing elements, stop safely and tell the user. Do not guess." |

## 5. Command-line tools

A good tool behaves like a good citizen: it is quiet when all is well, clear when not, and never surprises.

| Term | In simple words | Say this in your prompt |
|---|---|---|
| Exit code | A number for success or failure | "Return 0 only for success and document the other codes." |
| stdin / stdout / stderr | Input, result, messages | "Write results to stdout and messages to stderr, so pipes work." |
| TTY detection | Is a person watching? | "Use colour and progress only in a real terminal, and offer `--json` for programs." |
| Dry run | Show, do not change | "Support `--dry-run`, and ask before deleting unless `--yes` is given." |
| Config order | Which setting wins | "Flag beats environment, environment beats project file, project beats user file." |
| Signal handling | Ctrl+C in the middle | "On interruption, clean temporary files and leave data complete." |
| Shell completion | Tab suggestions | "Generate completion for the common shells." |

## 6. Games and 3D

**Method:** write the fun in one sentence -> grey-box prototype of one minute -> let five people play without help -> repeat until they want another round -> then art, sound, levels. This **vertical slice** (one short part in final quality) shows the real cost.

| Engine or approach | Choose it when | Avoid it when |
|---|---|---|
| Unity | 2D, 3D, mobile, many learning sources | Licence terms do not fit. Check them now |
| Unreal | High-end 3D, large worlds | Small 2D or weak target devices |
| Godot | Open source, 2D and moderate 3D | You need a console path without extra help |
| Web canvas / WebGL / WebGPU library | Playable by link, product viewers | Very large worlds |
| Own engine | Learning, or a very special need | You want to finish a game |

| Term | In simple words | Say this in your prompt |
|---|---|---|
| Game loop | Read input, update, draw, repeat | "Separate a fixed update for physics from drawing." |
| Delta time | Time since the last frame | "Movement must be the same at 30 and 144 frames per second. Test both." |
| Frame budget | Time for one picture: about 16.7 ms at 60 per second | "Profile on the weakest target device and list the largest costs." |
| Object pool | Reuse objects | "Pool bullets and effects to avoid pauses by memory clean-up." |
| ECS | Data and behaviour in separate parts | "Use it only if we have thousands of similar objects." |
| State machine | Allowed states and changes | "Model the enemy as states with clear changes, and draw the diagram." |
| Coyote time | A small forgiveness for late jumps | "Add input forgiveness and make each value adjustable." |
| Draw call | One order to the graphics card | "Reduce draw calls by batching, atlases and instancing." |
| LOD | Simpler models far away | "Create detail levels and culling, and show the numbers before and after." |
| glTF | A common file format for 3D on the web | "Export glTF, compress textures and geometry, set real size and origin." |
| PBR | Materials based on real light | "Use base colour, roughness, metalness and normal maps, and test in two lightings." |
| Client prediction | Hide network delay | "Predict own movement, correct from the server, and smooth other players." |
| Authoritative server | The server decides | "Clients send input, not results. The server checks speed, distance and cooldown." |
| Deterministic lockstep | All simulate the same steps | "Use it for many units and few bytes, and detect different results with checksums." |

**Fair play:** no hidden costs, show real chances where the law requires, protect children, add subtitles, changeable keys, colour-blind support and an option to reduce shaking.

### AR and VR
- Steady frame rate matters more than detail, because delays cause sickness.
- Offer teleport or slow turning, a seated mode and a boundary. Never move the camera without the user.
- Real scale, reachable controls, short sessions. Test on the real headset, not only in the editor.
- Say: "Design for comfort first: list every camera movement and the option to reduce it."

## 7. Embedded, IoT and robotics

```
sensor -> device firmware -> gateway -> broker -> service -> app
              |  local rule and safe state work without network
```

| Term | In simple words | Say this in your prompt |
|---|---|---|
| Microcontroller | A small chip for one job | "Choose the board by pins, power, radio and memory. Show the calculation." |
| RTOS | A small system with task priorities | "Use it only if we have several timed tasks. List priority and deadline of each." |
| Interrupt | Hardware calls the code now | "Keep interrupts short, and pass work to the main loop." |
| Debounce | Ignore the shaking of a button | "Debounce in software and test fast presses." |
| Watchdog | Restarts a hanging device | "Enable it, and feed it only when all important tasks are healthy." |
| MQTT | Small messages through a broker | "Define topics, delivery level, retained messages and last will." |
| Power budget | Energy used in a day | "Calculate battery life from sleep, wake and send times. Measure the real current." |
| OTA update | New firmware over the network | "Use signed images, two slots, and automatic return when the start fails." |
| Device identity | Each device has its own key | "Never share one password for all devices. Support lost and sold devices." |
| Brownout | Voltage drops for a moment | "Protect storage from half writes and define the state after restart." |
| PID control | Corrects by error, sum and change | "Limit the output, stop integral wind-up, and tune in simulation first." |
| ROS | A common toolkit for robots | "Record sensor data, and replay it as a test." |
| Digital twin | A model of the real thing | "Say which decisions the model may support and how we compare it with reality." |

**Safety comes before software.** For anything that moves, heats, flies, drives, treats people or uses mains power:
- a physical emergency stop that works without software,
- a defined safe state for lost signal, crash and restart,
- limits for speed, force and temperature, checked independently,
- simulation -> no load -> slow with a person present -> normal use,
- a qualified engineer and the safety standards that apply. An AI review does not replace them.

## 8. Blockchain and smart contracts

**Be honest first.** A blockchain helps when several parties who do not trust each other must share a record, and no acceptable operator exists. In most products a normal database with an audit log is cheaper, faster, private and can be corrected.

| Question | If the answer is no |
|---|---|
| Do several independent parties write? | Use a database |
| Is there really no trusted operator? | Use a database |
| Is public, permanent data acceptable? | Do not store it there |
| Can users manage keys, fees and lost access? | Rethink the product |
| Is the outside fact provable on the chain? | You still need trust in whoever reports it |

| Term | In simple words | Say this in your prompt |
|---|---|---|
| Smart contract | A public program that is hard to change | "Keep it minimal, use audited libraries, and list every person with special power." |
| Reentrancy | A called contract calls back too early | "Check, change state, then call outside. Add a guard and an attack test." |
| Oracle | Brings outside facts in | "Handle stale, wrong and manipulated values." |
| Gas | The fee for each step | "Avoid loops without limit, and test the worst case." |
| Upgradeable contract | Code can be replaced | "Explain who can upgrade, the delay, and what users must trust." |
| Testnet | A network with worthless coins | "Work only on a local chain and testnet. Never ask for a real private key." |
| Invariant test | A rule checked over random actions | "Prove by fuzzing that total deposits always equal the sum of balances." |

Money contracts need an independent audit, a bug reward, limits and legal advice before real use.

## 9. Typical failure cases

| What happened | Cause | Fix |
|---|---|---|
| Field workers lost a day of data | Forms were kept only in memory | Local database and outbox, test by killing the app |
| Updates became impossible | The signing key was only on one lost laptop | Managed signing, a protected backup, two owners |
| The game was twice as fast on new screens | Movement for each frame | Fixed update and delta time |
| Players had unlimited money | The client sent the final score | The server calculates it |
| Thousands of devices were dead after an update | No second slot, power loss while writing | Two slots, health check, small first group |
| All devices reconnected at once and broke the server | The same waiting time | Random growing waits |
| An extension leaked page content | It trusted messages from any page | Check origin and shape, fewer permissions |
| A cleaning tool deleted the wrong folder | An empty variable in the path | Refuse empty and root paths, dry run first |

## 10. Large and serious projects
- **Many phone models:** measure your real users' devices, test on a small set of real phones and a device farm.
- **Company apps:** device management, single sign-on, remote data removal, long support for old versions.
- **Live games:** matchmaking, regions, cheat reports, season content, and a plan for ending the service.
- **Device fleets:** register, group, monitor, update in stages, replace, and retire each device safely.
- **Product families:** share rules and API types, but let each platform feel natural.

## Common mistakes
- Building the app before checking that the platform allows its key function.
- Testing only in an emulator, on fast Wi-Fi, with a new phone.
- Asking for all permissions on the first screen.
- Assuming that users update.
- Making beautiful levels before the game is fun.
- Trusting the client in games, payments and measurements.
- Treating a moving machine like a website where you can "just restart".
- Choosing blockchain first and looking for a problem later.

## Ready prompts

```text
Which form fits this idea best: [idea]? Users: [who], devices: [which],
offline: [yes/no], special functions: [camera, files, background...].
Check on the official pages that each platform allows the key function.
Recommend one form, name what we lose, and plan a small proof test.
```

```text
Design offline work for [app]. Data: [list]. Longest time offline: [days].
Give me the local model, outbox, cursor, deletions, conflict rule for each
kind of data, and what the user sees. Test: app killed, change sent twice,
two devices edit the same record, wrong clock, old app version.
```

```text
Make a playable grey-box prototype of [game] with simple shapes only.
The fun in one sentence: [sentence]. Put every balance value in one file.
Same speed at any frame rate. Then tell me what to watch when five people
play it, and what would make us change the idea.
```

```text
Plan firmware for [device] with [sensors, outputs, power, network].
List states and the safe state, power budget, message format, identity,
signed update with return, and behaviour without network.
Mark everything that a qualified person must check. Simulate first.
```

```text
Prepare [app] for the [store]. Read today's official rules and make a table:
rule, our state, what to do. Include privacy forms, account deletion,
permissions, payments, signing, test account and staged rollout.
I will sign in and submit myself.
```
