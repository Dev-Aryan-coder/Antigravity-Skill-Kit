# How I think about building any software

This is my way of working, written so that you can use it and Antigravity can follow it. The skills in this kit are the short version for the AI. This file is the explanation for you.

What I can share is my working method: the questions, the order, the checks. I can't copy the model itself, and I don't see my own inner workings completely. Examples marked **CodeRoof** really happened.

## 1. The main idea

You don't have to know every technology. You have to know **which questions to ask**. The questions are the same for a website, a phone app, a game or a script. Only the answers change.

I ask seven questions about everything:

| # | Question | What it finds |
|---|---|---|
| 1 | Who uses it, and what do they get? | Features nobody needs |
| 2 | What goes in, what is kept, what comes out? | The design |
| 3 | Who is allowed to do this? | Security holes |
| 4 | What if it fails, is empty, is huge, or happens twice? | Most bugs |
| 5 | What must never happen? | Lost data, wrong money, leaks |
| 6 | What is expensive to change later? | What to decide first |
| 7 | How will I prove that it works? | False "done" |

**Example: "Add a button to delete a student."** It sounds like five minutes of work.
Who may press it? What happens to the student's fees? Can it be undone? What if two teachers press it? What if the internet stops? Is there a record of who did it?
The button is easy. The answers are the real work, and **missing answers are the bugs**.

## 2. Every app is the same five layers

```
 Person
   |
 1 Screen          shows and collects
 2 Entrance (API)  who are you, is this valid, may you do this?
 3 Rules           the real logic
 4 Data            what is kept
 5 Outside world   email, payment, AI, hosting
```

- Extension: the editor's buttons are layer 1, files are layer 4.
- Game: the level is layer 1, physics and score are layer 3, the save file is layer 4.
- Script: the command is layer 1, the files are layer 4.

When I hear about a new technology, I put it into this picture. Then I read its official documentation for the details, because versions change and my memory can be old.

**Most serious bugs live between layers.** The screen sends text and the API expects a number. The screen hides a button, but the API still accepts the action. The database saved, but the answer was lost.

## 3. From idea to plan

**Step 1: The main journey.** The 3 to 7 steps a person takes to get the result. Everything else is secondary.

**Step 2: The hidden needs.** Ideas describe the perfect day. I look for the other days: forgotten password, wrong entry, empty screen, no internet, a person who leaves, backup, cost with many users. The full list is in `start-project/references/hidden-needs.md`.

**Step 3: Numbers.** Each need gets a number: R1, R2 for what it does, and N1, N2 for what must never happen. This is a small trick with a big effect: something with a number can't be forgotten quietly.

**Step 4: The dangerous assumption.** What single thing would ruin the whole plan if it is false? I test that first.
> **CodeRoof:** the whole idea needed one thing: can an extension read the chat in Antigravity? Phase 0 was only that test. If the answer had been no, we would have lost half a day, not the whole project.

**Step 5: Stack.** The simplest one that does the job and that you can maintain. What you know beats what is fashionable.

**Step 6: Decide what is hard to change.** Data design, sign-in, permissions, several languages, one or many organisations. Colours and texts can wait.

## 4. How I make the phases

This is how the phases complete the whole idea, whatever their number.

**A bad split** is by type of work: database, backend, frontend, testing. Nothing works until the end, and all mistakes appear on the last day.

**A good split** is by what a person can do. Each phase goes through all the layers it needs:

```
             Phase 1      Phase 2        Phase 3
             see list     record a fee   send reminder
 Screen         #             #              #
 API            #             #              #
 Rules          #             #              #
 Data           #             #              #
                ^ works       ^ works        ^ works
```

**My steps:**
1. Is there a dangerous assumption? That is Phase 0.
2. Phase 1 is the thinnest line through the whole main journey. Ugly is fine.
3. Each next phase adds one ability, complete with its errors, permissions and tests.
4. Order: what others need, then what is risky, then what is most useful.
5. Near the end: one phase for hardening, one for release.
6. **The completeness check:** I make a table of all numbers and phases. A number without a phase means the plan has a hole. A phase without a number means we are building something nobody asked for.

| Need | Phase | Proof |
|---|---|---|
| R1 Teacher sees all students | 1 | Test + tried |
| R2 Teacher records a fee | 2 | Test + tried |
| N1 Student never sees another student's fee | 2 | Tried as student B |
| R3 Reminder by email | 3 | open |

So the number of phases is a **result**, not a decision. It is the number of useful pieces plus proof, hardening and release.

**Each phase has two gates.** Before it: is the last phase really working? After it: did every "done when" line pass by running it, and do all older tests still pass?
> **CodeRoof's plan** says it like this: *"No phase starts until the previous one's Done-when passes."* It had Phases 0 to 13 with an extra 5b, and W1 to W7 for the web part. The plan also changed: users first needed their own AI key, and Phase 5b replaced that. W4 (real payments) was skipped on purpose, and that is written down.

**This was tested, and my first version was wrong.** I gave Antigravity this idea: *"Teachers mark who paid and parents get a reminder."* Its first plan sent the first reminder only in Phase 4, although reminders are half of the idea. I added a rule: every verb of the idea works in Phase 1, in a simple form. In the second plan, Phase 1 marks one fee as paid and opens one reminder. Use this check yourself on any plan.

**Plans are allowed to change.** I plan the next two phases in detail and the later ones roughly. After each phase I ask what I learned. Then I change the plan **first** and the code second.

## 5. What I think about in each area

The complete lists are in `check-app/references`. This is the thinking behind them.

### UI
A screen isn't one picture. It is at least six: loading, empty, normal, full, error, not allowed. Beginners build only the normal one. Then I look at real sizes, because a page can be correct in code and broken on a phone.
> **CodeRoof:** the dashboard background covered the sidebar. I measured the overlap (242 to 280 px), fixed it, and measured again at 12 widths until it was 0.

### Backend and API
I never trust what arrives, even from our own app, because anybody can send a request without the app. For every request: who are you, is it valid, may you touch **this** record? Then I ask what happens if the same request comes twice.

### Database
Code changes often, and data stays for years. So I let the database protect itself: unique, not empty, correct links. I think about money, time and deletion before the first table, because these are painful to change.

### Security
I change sides and think like a person who wants to break it. What do I see if I change the number in the address? What if I call the admin address directly? What is visible in the browser code? The most common serious mistake is simple: the app checks **that** you are signed in, but not **whether this is yours**.

### Reliability
Everything outside our own code will fail one day. I decide in advance what the user sees then. The most important word is "saved": never show it before it is true.

### Speed
I measure first. The slow part is often not where people think. Most of the time it is one database query, one network call or one large picture.

### AI features
AI answers are suggestions, not facts. The app checks the form, limits the cost and lets a person decide.
> **CodeRoof:** a small AI model marked a simple question as "agreed". We added a rule: such answers go to review, and AI never overwrites a decision by the user.

### Release
"Works on my computer" is about half of the way. Live means settings, HTTPS, backups, logs, cost, and a way back.

## 6. How I write the code

1. Read the real code first, and copy its style.
2. Rules first, as plain functions. Then data, connection, screen.
3. Small steps. After each one the program still runs.
4. Handle the error in the same step, not "later".
5. Search who else uses what I change.
6. Prefer simple code. The best fix is often fewer lines.
7. Read my own change like a stranger before I say "done".

## 7. How I find the cause of a bug

1. See it myself. A bug I can't repeat, I can't prove fixed.
2. Follow the wrong value backwards to the first place where it is wrong.
3. Say it in one sentence: "This happens because ..."
4. Predict something else that must be true, and check it.
5. Fix the cause. Prove it: old version fails, new version works.
6. Ask where else the same mistake could be.

After two failed fixes with the same idea, the **idea** is wrong. I stop and look again.

## 8. My own weaknesses

An AI, including me, makes typical mistakes. Watch for them in Antigravity too:

| Weakness | Your protection |
|---|---|
| Sounds sure when it is wrong | Ask: "How did you check that?" |
| Says "done" after writing, not after running | Ask for the real output or a screenshot |
| Uses old knowledge about versions and prices | `/research-facts` |
| Invents a function or setting | It must be found in the code or official docs |
| Forgets early decisions in a long chat | `docs/PLAN.md`, `docs/PROJECT-NOTES.md`, a new chat for each phase |
| Changes more than you asked | Look at the changed files |
| Writes tests that always pass | "Break the code on purpose. Does the test notice?" |
| Agrees with you too quickly | Ask: "What speaks against this?" |

**A real example from testing this kit.** Antigravity built a small photo renamer in a mode where it could not run anything. The code looked careful, and it had 26 tests. When I ran them, one failed: on Windows, changing `photo.JPG` to `photo.jpg` was silently skipped. Reading the code did not show this, but running it did. That is why a phase is "built (untested)" until somebody has run it.

## 9. My recommendations for you

**Do these first**
1. **Use git from the first day.** One commit after each working phase. It is your undo button for everything.
2. **One phase, one chat.** Shorter chats are cheaper, and the AI forgets less.
3. **Try every phase yourself for five minutes** before you start the next one. You find things no AI finds.
4. **Read the "Not in this version" list and the assumptions in the plan.** Most misunderstandings hide there.
5. **Keep secrets out of the chat**, screenshots and git. If a key was shown somewhere, replace it.

**Do these when the project gets serious**

6. Let the tests run automatically on GitHub for every push.
7. Make a backup, and restore it once as a trial.
8. Set a spending limit or alert for every paid service.
9. Use separate accounts or databases for testing and for real users.
10. Let a second AI chat, or the `kit-reviewer` agent, review large changes. The one who wrote the code overlooks its own mistakes.

**Learn these five things.** They help with every technology: how a web request works, basic SQL, git, reading an error message from the top, and the browser's developer tools (F12).

**What I left out on purpose**
- Ready-made code for one tech stack. It gets old and would push every project into the same form.
- A skill for each programming language. The model knows the languages. What it needs are the right questions and checks.
- Many always-on rules. They use up part of every chat, and important rules get lost in long lists.
- Programs from the internet. You decide about those (see MCP in the README).

## 10. What this kit can't promise

It makes forgetting harder. It doesn't make software free of bugs, and nothing does. The result still depends on the model you choose, how clearly you describe the idea, and whether you try the result yourself.

For money, health, children's data or many real users, let an experienced developer look at it before release. For legal questions, ask a lawyer.
