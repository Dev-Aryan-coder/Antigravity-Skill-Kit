# 2. Product thinking and development methods

Good code for the wrong need is waste. This chapter covers the work before and around the code: understanding the problem, writing requirements that can be checked, choosing a method, planning, and organising people. It works for one student with an idea and for many teams on one large product. The size of the process changes, the questions do not.

## From problem to product

```text
 problem -> evidence -> requirements -> smallest useful version -> learn
    ^                                                                |
    +------------------- change the plan, not only the code ---------+
```

### Discovery

| Term | In simple words | Say this in your prompt |
|---|---|---|
| Problem statement | Who has which problem, and what it costs them | "Write the problem in three sentences without naming any solution. Say how people solve it today." |
| Stakeholder | Anyone who decides, pays, uses or is affected | "List all stakeholders with what each wants, fears and can block." |
| Persona | A short description of a typical user | "Describe three user types by task, skill, device and place. Mark what is proven and what is guessed." |
| Job to be done | The progress a person wants to make | "Write it as: When [situation], I want to [action], so I can [result]." |
| User journey | All steps from need to result | "Draw the journey step by step, including what happens before and after our product. Mark where people give up." |
| Pain point | Where it hurts today | "Order the pains by how often they happen and how much they cost." |
| Assumption map | Guesses sorted by risk | "List our assumptions. Order them by 'ruins the project if wrong' and 'how unsure we are'. Suggest a cheap test for the top three." |
| Feasibility study | Can it be done, legally and with the money? | "Check technical, financial, legal and operational feasibility. Name the one fact that could stop the project." |
| Build, buy or reuse | Make it, pay for it, or use existing | "Compare building, buying and open source over three years: cost, control, risk, and how to leave." |
| Success metric | The number that shows value | "Choose one main number and two warning numbers that must not get worse." |

### User research without a big budget

1. Talk to five people of the same group. Ask about the last time it happened, not "would you use this?".
2. Watch them do the task today. Write down each detour, note and repeated entry.
3. Show a sketch or a clickable model. Give a task, stay silent, and note where they stop.
4. Change the sketch and repeat. Only then build.

| Method | Use it to learn | Do not use it to learn |
|---|---|---|
| Interview | Reasons, habits, words they use | How many people think so |
| Observation | What people really do | What they wish for |
| Survey | How common something is | Why it happens |
| Usability test | Where a design confuses | Whether people will pay |
| A/B test | Which version performs better | Small differences with few users |
| Support messages, logs | Real problems at scale | Needs of people who already left |

An AI can play a user to find questions, but **it is not a user**. Say: "Invent critical questions a [role] could ask. Do not present invented answers as research."

## Requirements

### Kinds

| Term | In simple words | Say this in your prompt |
|---|---|---|
| Functional requirement | What the system does | "Number each function as R1, R2. Each must be checkable in one sentence." |
| Non-functional requirement | How well it does it | "Add numbers for speed, availability, security, privacy, accessibility, support and cost. Explain each number." |
| Business rule | A rule of the real world | "Write the refund rules as a decision table with every combination and one example each." |
| Constraint | A fixed limit | "Separate real limits (law, contract, device) from habits that we could change." |
| Edge case | A rare but possible situation | "For each rule give the case at the limit, the empty case and the repeated case." |
| Never rule | What must not happen | "Write rules that start with 'never' for money, private data, safety and lost work." |
| Dependency | Something we need from others | "List what we wait for, from whom, by when, and what we do if it is late." |
| Out of scope | Left out on purpose | "List what we will not build and why, so that nobody expects it." |
| Data requirement | What is stored and for how long | "For each data item: purpose, owner, who can see it, how long it is kept, how it is deleted." |
| Traceability | The line from need to test | "Keep a table: requirement, design part, code, test, status." |

### Non-functional requirements need numbers

| Weak | Strong |
|---|---|
| "Always available" | "Available [target] of the month during opening hours; planned breaks are announced" |
| "Handles many users" | "[N] people at once, each doing [action] every [time], with answers under [time] for 95 of 100 requests" |
| "Easy to use" | "A new employee completes a sale without help in the first try, tested with five people" |
| "Data is safe" | "After a crash we lose at most [minutes] of data and are back in [hours]; tested twice a year" |
| "Easy to change" | "A new tax rate is added without changing code, and it has a start date" |

Two terms for large systems: **RPO** is how much data you may lose, measured in time. **RTO** is how long you may be down. Say: "Propose RPO and RTO for each kind of data and show what each step better would cost."

### User stories

A story is a promise to talk, not a complete specification: *As a [role], I want [action], so that [benefit].* Add acceptance criteria.

| Quality (INVEST) | Test question |
|---|---|
| Independent | Can we deliver it without waiting for another story? |
| Negotiable | Is the way to do it still open? |
| Valuable | Does a user notice it? |
| Estimable | Do we understand it well enough? |
| Small | Can it be finished in a few days? |
| Testable | Can we say yes or no at the end? |

Ways to split a large story: by step of the journey, by rule, by kind of data, by role, simple case first and exceptions later, manual first and automatic later. **Do not split** into "database", "API" and "screen", because none of them helps a user alone.

```text
Story: As a librarian I want to extend a loan so that the reader keeps the book.
Given a book due tomorrow and no reservation
When  the librarian extends it
Then  the new date is 14 days after the old date, and the reader is informed

Given the same book with a reservation by another reader
When  the librarian extends it
Then  it is refused, the date is unchanged, and the reason is shown
```

## Priorities and the first version

| Term | In simple words | Say this in your prompt |
|---|---|---|
| MVP | Smallest version that proves the value | "Which smallest version lets one real user reach the result? Every action of the idea must exist in simple form." |
| Prototype | Shows an idea, is thrown away | "Make a clickable model with invented data. Mark clearly that nothing is saved." |
| Proof of concept | Proves that something is technically possible | "Test only whether [technology] can do [thing]. Give yes or no with measurements." |
| Pilot | Real use with a small group | "Plan a pilot with one branch: who, how long, what we measure, and when we stop it." |
| MoSCoW | Must, should, could, won't now | "Sort the needs with MoSCoW. 'Must' means that the release is useless or illegal without it." |
| Value and effort | Compare gain and work | "Place each item in a value and effort table. Explain the three most surprising places." |
| Cost of delay | What waiting costs | "What do we lose for each month that this comes later?" |
| Kill criteria | When we stop | "Write now which result would make us stop or change direction." |
| Roadmap | Direction by goals, not promises | "Write a roadmap in now, next and later. Each item is a problem to solve, not a feature name." |

**Typical failure:** a company built a chat, points and a shop for its delivery app before a driver could confirm a delivery without internet. Drivers returned to paper after two days. **Fix:** one screen, offline first, tested on one van for a week. **Lesson:** the first version belongs to the hardest moment of the main user, not to the longest feature list.

## Development methods

No method makes a project good by itself. Each one answers a question: how do we handle what we do not know yet?

| Method | How it works | Choose it when | Avoid it when |
|---|---|---|---|
| Waterfall | Requirements, design, build, test, in order | Needs are stable, late change is very expensive, formal approval is required | You are still discovering the need |
| Agile | Small useful steps, regular feedback, changing plans | Needs will change and users can answer often | It is an excuse for having no plan |
| Scrum | Fixed short periods, clear roles, regular meetings | One team, one product, work that can be planned for some weeks | Constant urgent requests, or one or two people |
| Kanban | Visible flow, limit on work in progress | Support, operations, mixed or urgent work | Nobody respects the limits |
| XP | Pair work, tests first, constant integration | Quality matters and code changes often | The team rejects its technical habits |
| Shape Up style | Fixed time, flexible scope | Small senior teams with product freedom | A contract fixes every detail |
| Lean startup | Build, measure, learn | A new market with unknown demand | The need is already certain |
| Stage gates plus agile | Approval points outside, small steps inside | Hardware, medicine, public sector | A small internal tool |
| Scaled frameworks | Rules for many teams | Many teams must release together | The real problem is a system with too many dependencies |

### Terms of agile work

| Term | In simple words | Say this in your prompt |
|---|---|---|
| Backlog | Ordered list of possible work | "Order the backlog by value and risk. Remove what nobody will miss." |
| Sprint | A short fixed period with one goal | "Suggest one sprint goal in a sentence. Choose only work that serves it." |
| Definition of ready | Clear enough to start | "Check whether this story can start: goal, examples, dependencies and open questions." |
| Definition of done | The same finish line for all | "Write a definition of done that a stranger can check." |
| Daily | Short talk to unblock work | "Turn these notes into: finished, blocked, needs a decision." |
| Review | Show the running product to users | "Write a five-minute demo script with real data and three questions for the users." |
| Retrospective | Improve how we work | "From these events find one cause and one change to try. No blame." |
| WIP limit | Maximum number of started things | "We have [n] started tasks. Which should be finished before anything new starts?" |
| Cycle time | From start to done | "Show where tasks wait the longest, not who is slow." |
| Technical debt | Work we borrowed from the future | "List debt with the cost it causes each month, the risk, and the effort to repay it." |

### Methods for writing the software

| Term | In simple words | Say this in your prompt |
|---|---|---|
| TDD | Failing test, simple code, clean up | "Use TDD: show the failing test first, then the smallest code, then the cleanup, one rule at a time." |
| BDD | Agree on behaviour with examples | "Write the examples in words of the business. The same sentences become automatic tests." |
| DDD | Code follows the language of the business | "Find the business areas, their words and their borders. Show where the same word means different things." |
| Bounded context | An area where words have one meaning | "Name each context, the data it owns and how it talks to the others." |
| Aggregate | Data that must change together | "Which data must be correct together in one step? Keep each group small." |
| Event storming | Collect business events on a wall | "List all events in the past tense, such as 'invoice was paid'. Then add who causes them and which rule applies." |
| Spec-driven development | An exact specification leads the code | "First write the specification with rules, examples and errors. Code only what is in it. If you find a gap, change the specification first." |
| Contract-first | Agree on the interface before building | "Write the API contract with errors and examples. Both sides test against it." |
| Trunk-based development | Small changes joined every day | "Split this into changes that can be joined safely each day, hidden behind a switch if unfinished." |
| Continuous discovery | Learn from users every week | "Plan one small user contact each week, connected to our next decision." |

**When TDD is right:** rules, calculations, parsing, bugs. **When it is awkward:** exploring a new library or searching for a visual design. Explore first, throw it away, then build with tests.

**When DDD is right:** complex business rules, many experts, long life. **When it is too much:** a simple list to create, edit and delete.

### Methods outside normal apps

| Field | What is different | How to work |
|---|---|---|
| Data and machine learning | The result is uncertain | Short experiments with a baseline, fixed measure and stop rule |
| Hardware and devices | Changes are slow and expensive | Simulate early, plan several prototypes, freeze interfaces |
| Safety-critical | A mistake can hurt people | Formal standards, hazard analysis, independent tests, full traceability |
| Games | Fun cannot be specified | Playable core first, test with players weekly |
| Marketing sites | Content decides | Message and text first, then design, then measure |
| Migration of old systems | Must run all the time | Replace piece by piece, compare old and new results |
| Research | The question changes | Notes for each experiment, reproducible runs, share failures |

## Estimation and planning

An estimate is a range with reasons, not a promise.

| Term | In simple words | Say this in your prompt |
|---|---|---|
| Range | Best, likely and worst case | "Estimate best, likely and worst. Name what causes the worst case." |
| Reference class | Compare with similar past work | "Compare with these finished tasks. Which was most similar, and how far off was the first guess?" |
| Story points | Size compared with other tasks | "Compare sizes only inside this team. Do not turn points into hours." |
| Critical path | The chain that decides the end date | "Show the longest chain of dependent work. Which delay moves the end date?" |
| Buffer | Time for the unknown | "Put one visible buffer at the end, not hidden time in each task." |
| Timebox | Fixed time, open result | "Spend at most [time] on this question. Then report what we know." |
| Risk register | List of what could go wrong | "For each risk: sign, chance, harm, prevention, plan B and owner." |

When the date is too close there are only four honest choices: less scope, later date, more suitable help early, or more risk that somebody accepts openly. Adding people late often makes it slower, because they must learn first. Lower quality is not a fifth choice, because it returns as delay.

## Roles, also when you are alone

| Role | Question they protect | Ask the AI to take this view |
|---|---|---|
| Product owner | Is it worth building? | "Remove everything that does not serve the goal." |
| Domain expert | Is it correct in real life? | "Which rules of this profession did we miss? Mark what an expert must confirm." |
| Designer | Can people use it? | "Walk through it as a tired beginner on a phone." |
| Architect | Can it grow and change? | "Which decision will hurt us in two years?" |
| Developer | Is it simple and correct? | "What is the smallest complete change?" |
| Tester | How does it break? | "Find the situation where it is wrong." |
| Security | How can it be misused? | "How would a user with a normal account abuse this?" |
| Operations | Can it be run at night? | "What wakes someone up, and what do they do then?" |
| Support | Can we help a user? | "Which ten questions will users ask?" |
| Finance and legal | Can we afford and allow it? | "What grows with each user? Which questions need a lawyer?" |

For large work, write **who decides, who does it, who is asked and who is informed** for each important decision. One decision has one decider.

### Many teams on one product
- Cut teams by business area, so that each can deliver alone. Teams that must always wait for each other show a wrong cut.
- The structure of the software tends to follow the way people talk to each other. Plan both together.
- Shared parts need an owner, a contract, a version and a promise about support.
- Decide once about identity, logging, design system, security rules and data names. Leave the rest to the teams.

## Documents worth writing

| Document | Length | Answers |
|---|---|---|
| One-page brief | 1 page | Why, for whom, success, limits |
| Requirements | A table | What must be true |
| Design proposal (RFC) | 2 to 5 pages | Options, choice, risks, open questions |
| Decision record (ADR) | Half a page | What we chose and why |
| Runbook | Steps | What to do when it breaks |
| User help | Short tasks | How do I do [task]? |
| Post-incident review | 1 to 2 pages | What happened, why it was possible, what changes |

Write for the reader who arrives in one year. Keep the document beside the code, so that both change together. Delete documents that are no longer true, because a wrong document is worse than none.

## Common mistakes

- Asking users for features instead of watching their problem.
- Calling it agile while the date, scope and cost are all fixed.
- Writing 60 pages that nobody reads, or nothing at all.
- "Everything is priority one."
- An MVP that proves nothing because the main action is missing.
- Measuring lines of code, points or hours instead of results for users.
- Copying the process of a very large company for three people.
- Hidden decisions in chats and meetings that nobody can find again.
- Forgetting support, training, data migration and switching off the old system.

## Ready prompts

**Discovery**
```text
I think that [people] have the problem [problem]. Do not propose software yet.
Separate what I know from what I assume. List the riskiest assumptions and how to test
each one this week without code. Write ten interview questions about real past situations.
Name existing solutions, including paper and spreadsheets, and why people stay with
them.
```

**Requirements workshop**
```text
Turn this text into requirements: [text].
Give me: roles, main journey, numbered functions, non-functional needs with proposed
numbers,
"never" rules, data with purpose and lifetime, outside dependencies, and what is out of
scope.
Mark each line: said by me, added by you, or needs an expert.
Then write Given/When/Then examples for the five riskiest lines, including refusals.
```

**Choose a method**
```text
Project: [description]. Team: [people and skills]. Fixed: [date, budget, law].
Unknown: [what we do not know]. Recommend the lightest way of working that handles our
risks.
Say which meetings and documents we need, which we do not need, how we show progress,
and the sign that tells us the method does not fit.
```

**Plan for a large product**
```text
Goal: [goal] for [organisations and users]. Existing systems: [list].
Make a plan in now, next and later. Cut by business area, not by technical layer.
For each area: value, owner, dependencies, main risk, first usable result, and proof.
Include data migration, training, support, security review and switching off old
systems.
Show the critical path and three points where management can stop or change direction.
```
