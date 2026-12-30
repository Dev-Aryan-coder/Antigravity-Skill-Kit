---
name: run-app
description: Starts the real app and uses it like a person, whatever kind it is, such as website, API, phone app, desktop program, extension, game, command line tool or bot. Use when asked to run, start, show or screenshot the app, or to see a change working.
---

# Start the app and see it work

## Start
1. Find the start command in `docs/STACK.md`, the README or the build file. Do not guess.
2. Is it already running? Look at the port first. Do not stop a program that you did not start.
3. Needed first: packages installed, settings file made from the example, database running, tables created. If a secret is missing, say its **name** and where it goes. Never ask for the value in the chat.
4. Start servers in the background. Wait until the health address or the page answers. Do not only wait some seconds.
5. If it does not start, read the **first** error, not the last one.

## Use it
| Kind | How |
|---|---|
| Website | Open it in the browser tool. Do the journey by clicking and typing. Look at the console and failed requests. Screenshot at 375 px and at desktop width |
| API | Real requests: one good, one without sign-in, one wrong. Show status and body |
| Phone app | Emulator or real phone. Screenshot and device log. Turn the network off once |
| Desktop | Start the built program too, not only development mode |
| Editor extension | Extension development window, then the packed file |
| Browser extension | Load the built folder, open a real page |
| Command line | Good input, wrong input, `--help`, exit code |
| Bot or automation | Test channel or test account, never the real one |
| Background job | Start it by hand once, then twice |
| Game | Start scene, five minutes of play, frame time |

If you cannot see it yourself (no emulator, no device), say so. Give the user at most five exact steps and what they should see.

## Finish
Stop only what you started. Remove test data that you made. Report: what was started, what you did, what you saw, what you could not try. If the start was difficult, write the working commands into `docs/STACK.md`.
