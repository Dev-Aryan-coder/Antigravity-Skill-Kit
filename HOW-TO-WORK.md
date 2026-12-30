# How to work on any project with this kit

This is the page to keep open. It works for a website, app, extension, game, script or AI project.

You do four things: **say what you want, decide, try it yourself, say yes or no.** The AI does the rest.

## The whole way in one picture

```
 IDEA
  |   /start-project              you get docs/PLAN.md with phases
  v
 CHECK THE PLAN                   you read it and answer the questions
  |   /use-stack                  technologies and current versions
  v
 PHASE 1  -> try it yourself -> save -> PHASE 2 -> try -> save ...
  |   /run-phase                  small pieces that work each time
  v
 COMPLETE?
  |   /find-gaps  /check-app  /check-health
  v
 LIVE
      /release-app                with a way back
```

## Step 0: prepare the folder (5 minutes, once)

1. Make an empty folder, or take your existing project.
2. Install the kit:
   ```powershell
   node "C:\path\to\Antigravity-Skill-Kit\install.cjs" "C:\path\to\your-project"
   ```
3. Open the folder in Antigravity and start a **new chat**. From now on the kit is always on: each answer about your project starts with `Kit: ...`. If the line is missing, write: `Follow the kit.`
4. Use git from the first day. Say: `Start git here and make a first commit.` Git is your way back.

## Step 1: choose your size

| Size | Example | What you do |
|---|---|---|
| **Tiny**, under 2 hours | Script, one page | Say what you want, then `/verify-work`. No plan needed |
| **Normal**, days to weeks | App with accounts and data | All steps on this page |
| **Large**, weeks to months | Several apps, like website + server + extension | All steps, and also "Big projects" below |

Do not use the large way for a tiny project. That only costs time and quota.

## Step 2: tell the idea

Six things are enough. Simple words are fine:

```
/start-project
GOAL: [what a person can do when it is finished]
USERS: [who, and about how many]
MUST DO: [3 to 7 actions]
MUST NEVER: [the worst thing that could happen]
LIMITS: [deadline, money per month, what I know]
PROOF: [what I want to see to believe it]
```

You don't know the technical words? Use `/complete-prompt` and tell it like to a friend.

**Read the plan before you say yes.** Check only four things:
1. Is **my** main action in phase 1?
2. Is something in it that I did not ask for and do not need?
3. What costs money?
4. Do I understand each phase? If not: `/explain-simply`

## Step 3: build phase by phase

| You say | What happens |
|---|---|
| `/run-phase Start phase 1` | It builds one piece and checks it |
| *You try it for 5 minutes* | Click everything. Type nonsense. Reload in the middle |
| "This is wrong: ..." | Say what you did, what you expected, what you got |
| "Good. Commit." | Saved. You can always come back here |
| `/run-phase Start phase 2` | The next piece |

**The most important rule: never start the next phase while the last one is broken.** Mistakes on top of mistakes are very hard to find.

## Step 4: every day

| When | Say |
|---|---|
| Start of the day, or a new chat | `/continue` |
| Before changing something that many places use | `/what-breaks [file or feature]` |
| Before building something common, such as sign-in or upload | `/ready-parts` |
| After a change | `/verify-work` |
| End of the day, or the chat is long | `/project-notes`, then start a new chat tomorrow |

One chat for one topic. A very long chat gets slower, costs more and forgets things.

## Step 5: when something goes wrong

| Problem | Say |
|---|---|
| An error | `/fix-bug I did ... I expected ... I got ...` and paste the **whole** error |
| The same repair failed twice | `Stop. Undo the last attempts. Use the kit-debugger agent to find the cause.` |
| It changed too much | `Show me every changed file and why. Undo what does not belong to my request.` |
| It says "done", but you doubt it | `How did you check it? Show me the real output.` |
| It uses old code or wrong versions | `/use-docs Look it up for our installed version and give me the link.` |
| You are completely lost | `Go back to the last commit that worked.` It shows you what would be lost first |
| The bug could come back | `/bug-diary` |

## Step 6: finish

1. `/find-gaps`: what did the plan promise, and what is missing?
2. `/check-app`: safe, fast, usable? Repair everything marked **Stop**.
3. `/check-health`: is the code in good order, no passwords in git?
4. `/release-app`: go live step by step.
5. Open the live app on a phone, in another network, with a new account. Do the main journey once.

**Need a demo video?** `/make-video A 90 second demo of this app. Show me the script first.`

## Big projects

Website, server and app in separate folders? Do this **once**:

```
/connect-projects This product has these folders: [paths]. Then make the project map.
```

| When | Say |
|---|---|
| One feature through all parts | `/connect-projects Add [feature]. Write the API agreement first and show me.` |
| After each phase | `/check-all` builds and tests all parts |
| A 404 or empty data between parts | `/check-api` |
| Every 3 or 4 phases | `/check-health` |

## Agents: helpers with an empty head

An agent works beside the main chat and brings back a short answer. Antigravity often chooses them itself. You can also ask by name.

| You want | Say |
|---|---|
| Two parts built at the same time | `/work-in-parallel Let kit-backend and kit-frontend build [feature]. First write the agreement.` |
| Honest eyes on finished work | `Let kit-reviewer and kit-tester check this phase.` |
| Someone who does not know the app | `Let kit-user try the app.` |
| Safety for sign-in or money | `Let kit-security check this.` |
| Ready for the demo? | `Let kit-release check. GO or NOT YET?` |
| Is my idea good? | `Let kit-product and kit-architect attack the plan.` |

**More agents are not always better.** Each one starts from zero and uses quota. For a small change use none. Never more than three at once.

## What only you can do

- **Decide** what is important. The AI can only recommend.
- **Try it** like a real user. No test replaces this.
- **Type passwords, keys and card data yourself**, into the settings file or website. Never into the chat.
- **Say yes** before pushing, publishing, paying and deleting.

## Example: "An app for my college canteen"

| Day | You say | You have |
|---|---|---|
| 1 | `/start-project` Students order food, the canteen sees the orders, nobody waits in line | Plan with 5 phases. It also asks: what if the food is sold out? |
| 1 | "Yes, but without online payment for now" | Smaller plan |
| 2 | `/use-stack`, then `/run-phase Start phase 1` | A student orders, the canteen sees it. Ugly, but it works |
| 3 | You press "Order" twice and get two orders. `/fix-bug` | Repaired, with a test, and written in the bug diary |
| 4 to 8 | `/continue`, phases 2 to 4 | Accounts, sold-out food, nice design |
| 9 | `Let kit-user and kit-security check the app.` | A student could see other people's orders. Repaired |
| 10 | `/find-gaps`, `/check-app`, `/release-app` | Live, with a way back |

Look at day 3 and day 9. **Finding mistakes is a normal part of the work**, not a sign that you failed.

## Only five things to remember

1. Plan first, then code.
2. Small phases. Try each one yourself.
3. Commit when it works.
4. New topic, new chat, `/continue`.
5. "Show me the proof."

More: [ready sentences](PROMPTS.md), [all skills and tools](README.md), [why it works this way](HOW-I-BUILD-SOFTWARE.md)
