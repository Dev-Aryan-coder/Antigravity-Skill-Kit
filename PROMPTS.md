# Sentences you can copy into Antigravity

Replace the parts in [brackets]. Simple language is fine.

## Start
**You have an idea**
```
/start-project My idea: [what it does]. It is for [who]. Their problem today is [problem]. I must finish by [date]. I know [technologies, or "nothing yet"]. Find what I forgot and explain your choices in simple words.
```
**The project exists already**
```
/understand-project Explain how this project works, how to run it, and where it is risky. Do not change anything.
```
**Check the plan before you say yes**
```
Attack your own plan. What is missing, what is too big, what could fail first? Show me a table of every requirement with its phase and proof.
```

## Build
**Next phase**
```
/run-phase Start phase [number].
```
**New wish in the middle**
```
New wish: [wish]. Do not build it yet. What does it change in the plan, how much work is it, and should it be now or later?
```
**Before something difficult**
```
Before you code: what can go wrong here, who is allowed to do it, and what must never happen?
```

## Check
**Do not believe "done"**
```
How did you check that? Show me the command and the real output. What did you not check?
```
**A bug**
```
/fix-bug I did: [steps]. I expected: [expected]. I got: [result or full error]. Find the cause before you change anything.
```
**Tests**
```
/design-tests Find the cases that break [feature]. Show me the table first.
```
**One area**
```
/check-app Only check security. Explain each problem as a story: who does what, and what happens.
```
Instead of security: UI, API, database, speed, reliability, payments, AI features, release.

**What is left?**
```
/find-gaps Compare the plan with the real code. What is missing, half done or never tested?
```

## Finish
**Go live**
```
/release-app I want to put this online for [number] users with a budget of [amount]. Guide me one step at a time.
```
**Before a presentation**
```
/find-gaps I show this to [audience] on [date]. Walk through my demo path and find the 5 most likely things to go wrong.
```
**End of the day**
```
/project-notes Save what we decided, what works, what is next and what failed.
```
**New chat**
```
/continue Tell me where we are. Then wait.
```

## Any technology
**Start with the right pack**
```
/use-stack I want to build [product] with [technologies, or "you choose"]. Check that the parts fit together, look up the current versions, and write docs/STACK.md. Do not code yet.
```
**A technology you never used**
```
/use-stack We use [technology]. There may be no pack for it. Learn it from its official pages, run the official example first, then write the pack for this project.
```
**Do not guess**
```
/use-docs Look up [function or error] in the official documentation for our installed version. Give me the link.
```
**Is my project old?**
```
/use-stack Compare our packages with the current versions. Which upgrades matter for safety, which can wait, and which break something?
```

## Big projects
**Once, at the beginning**
```
/connect-projects This product has these folders: [website path], [backend path], [app path]. Then make the project map.
```
**Before you change something shared**
```
/what-breaks I want to change [file, address or table]. Show me what it touches before you change anything.
```
**One feature through all parts**
```
/connect-projects Add [feature]. First write the API agreement and show it to me. Then backend, then website, then app.
```
**Do the parts still fit together?**
```
/check-api Compare the addresses with the tool, and the fields of [feature] by reading both sides.
```
**After each phase**
```
/check-all Then tell me in simple words what failed, whether it is the code or my computer, and what was not checked.
```

## Agents
**Build two parts at the same time**
```
/work-in-parallel Build [feature]. Write the API agreement first. Then kit-backend and kit-frontend work together, and kit-tester checks the result.
```
**Fresh eyes after a phase**
```
Let kit-reviewer and kit-tester check this phase. Show me only problems that you confirmed yourself.
```
**Before a demo**
```
Let kit-user try the app like a stranger, and let kit-release say GO or NOT YET.
```

## Video
**Demo of my app**
```
/make-video A 90 second demo of this app for [who]. Voice: [male or female, language]. Show me the script as a table first. Then film the real app.
```
**Phone clip**
```
/make-video A 30 second clip in 1080x1920 for [Instagram, YouTube Shorts]. Show the result in the first 3 seconds.
```
**Change something**
```
/make-video In scene [03-demo] say "[new sentence]" and click slower. Make only this scene again.
```

## Keep the project healthy
```
/check-health Save the result. What are the three things that help most? Do not repair anything yet.
```
```
/ready-parts I need [sign-in, upload, search, ...]. Should we use something finished or build it? Show me at most three choices with cost.
```
```
/bug-diary Write down the bug we just fixed. Did we have the same kind before?
```

## When it goes wrong
**It repeats the same failed fix**
```
Stop. Undo the last attempts that did not work. List three different possible causes and how to test each one. Do not change code yet.
```
**It changed too much**
```
Show me every file you changed and why. Undo everything that does not belong to my request.
```
**You do not understand**
```
/explain-simply Explain this with an example from daily life. Then tell me what I have to decide.
```
