# 3. Architecture: the decisions that are hard to change

Architecture is the set of decisions that would be expensive to reverse: how the system is cut into parts, who owns which data, how parts talk, and what happens when one fails. A good architecture is not the one with the most boxes. It is the simplest one that meets the real quality needs and can still change. This chapter gives you the words, the choices, and the reasons against each choice.

## Start with qualities, not with technology

Two systems with the same functions can need completely different designs. The difference is in the qualities.

| Term | In simple words | Say this in your prompt |
|---|---|---|
| Quality attribute | How well the system does its job | "Choose the three most important qualities for this system, in order, and what we give up for them." |
| Availability | It works when needed | "Which functions must work when [part] is down? Describe the reduced mode for each." |
| Scalability | It handles more load | "What grows: users, data, traffic or teams? Show which part reaches its limit first and how we notice." |
| Latency | Time for one answer | "Give a time budget for the whole action and divide it between the steps." |
| Throughput | Amount of work per time | "How many jobs per hour at the busiest time, and how large may the queue become?" |
| Consistency | Everyone sees the same truth | "For each data item say: must be correct immediately, or may be a few seconds old. Explain what a user would see." |
| Durability | Saved data stays saved | "At which exact moment may we tell the user 'saved'? What survives a power cut?" |
| Maintainability | Easy to understand and change | "Show how the three most likely changes would look. How many parts does each touch?" |
| Observability | We can see what happens inside | "Which question must we answer at 3 a.m., and which log, number or trace answers it?" |
| Portability | Can move to another place | "What binds us to this provider? Estimate the work to leave and say whether that is acceptable." |
| Cost efficiency | Good result for the money | "Show the cost for 100, 10,000 and 1,000,000 users and which part dominates." |

### Quality scenarios
Make each quality testable: *source, event, situation, expected reaction, measure.*

```text
When the payment provider does not answer (event)
during the evening peak (situation),
the shop accepts the order as "payment pending" (reaction),
no order is lost, and the customer is informed within one minute (measure).
```

### Every gain has a price

| You want | You often pay with |
|---|---|
| Stronger consistency | Slower answers, less availability during network problems |
| Independent services | Network errors, harder testing, more operations work |
| Caching | Old data and difficult clearing |
| Generic, configurable code | Harder to understand, more combinations to test |
| Several regions | Cost, data conflicts, legal questions |
| Fast delivery with ready services | Dependence on a provider |

## Describe the design

**C4** describes a system in four zoom levels. Most projects need only the first two.

| Level | Shows | Reader |
|---|---|---|
| 1. Context | The system, its users, other systems | Everybody |
| 2. Containers | Programs and data stores that run | Developers, operations |
| 3. Components | Main parts inside one program | Developers of that program |
| 4. Code | Classes and functions | Rarely drawn, the code shows it |

```text
 Level 2 example

 [Customer] --https--> [Web app] ---> [Backend] ---> [(Database)]
                                         |  |
                       [Payment service]<+  +--> [Queue] --> [Worker]
                                                               |
                                                     [Email service]
```

Each arrow needs three facts: what is sent, whether the sender waits, and what happens when it fails.

| Term | In simple words | Say this in your prompt |
|---|---|---|
| Context diagram | The system from outside | "Draw the C4 context: users, neighbours, and what passes over each border." |
| Container diagram | The running parts | "Draw the containers with responsibility, data owned, protocol, and behaviour when each arrow fails." |
| Sequence diagram | Steps in time | "Show this action as a sequence, including timeout, repeat and double click." |
| ADR | A short record of one decision | "Write an ADR: situation, options, decision, reasons, consequences, and what would make us change it." |
| RFC | A proposal for discussion | "Write a proposal that a critic can attack. Put the weakest point first." |
| Fitness function | An automatic check of the design | "Add a test that fails if the domain code imports the web or database layer." |
| Trust boundary | Line between trusted and not | "Mark every place where data crosses into our control, and the check that happens there." |

### ADR template

```text
# 7. Use one relational database for orders and stock
Status: accepted, replaces none
Situation: order and stock must change together; one team; moderate load
Options:   A one database   B a database for each module   C event store
Decision:  A
Because:   one transaction prevents overselling; the team knows it
We accept: modules must not read each other's tables directly (checked by a test)
Review when: a module needs its own release rhythm or load exceeds [number]
```

## Styles of systems

| Style | Choose it when | Avoid it when |
|---|---|---|
| Single simple app | One team, normal business functions | Parts have truly different needs |
| Modular monolith | Growing product, clear business areas | Nobody protects the module borders |
| Microservices | Many teams, separate releases and scaling, strong operations | Small team, unclear borders, no automation |
| Event-driven | Many reactions to one event, peaks, loose timing | The user needs one immediate, certain answer |
| Serverless functions | Irregular load, small tasks, little operations | Long tasks, constant high load, strict start time |
| Pipeline | Data passes through clear steps | Many interactive decisions |
| Plugin or microkernel | Others extend your product | Extensions need deep changes in the core |
| Peer-to-peer or local-first | Offline work, user owns the data | Central control and immediate agreement are needed |
| Batch | Large amounts on a schedule | People wait for the answer |

### Modular monolith: the best default for most products

One program and one release, but clear modules inside. Rules:

1. Cut by business area (orders, stock, billing), not by technical type (controllers, services).
2. Each module owns its tables. Others ask through its public functions.
3. No circles between modules. Check this automatically.
4. Modules may share a transaction only if you decide it on purpose.
5. When one module really needs separate scaling or its own team, it can be taken out, because the border already exists.

**Say:** "Build a modular monolith. List modules, their public functions, owned tables and allowed dependencies, and add a test that enforces them."

### Microservices: what you must be able to do first

- Automatic build, test and release for each service.
- Central logs, measurements and request tracing across services.
- Versioned contracts, and tests that find a broken contract before release.
- Time limits, safe repeats, and a plan for partial failure.
- A team that owns each service, also at night.

Missing two or more of these means that a modular monolith is safer now.

**Typical failure:** a team of five split a small shop into eleven services. One order needed six calls. When the slowest was down, nobody could buy, and a small change needed four releases. **Fix:** they joined them into one program with four modules and kept only the picture processing separate, because it had a different load. **Lesson:** a distributed monolith has the costs of both styles and the benefits of neither.

## Inside one program

| Term | In simple words | Say this in your prompt |
|---|---|---|
| Layered architecture | Screen, rules, data, each uses the one below | "Use three layers. The rules layer must not know about HTTP or SQL." |
| Hexagonal (ports and adapters) | Core rules in the middle, outside world at the edges | "Define ports for storage, time and email. Test the core without any of them running." |
| Clean architecture | Dependencies always point to the rules | "Draw the dependency direction and show that no inner part imports an outer one." |
| Vertical slices | Each feature has all its layers together | "Organise by feature. Share code only after the third real use." |
| Dependency injection | A part receives what it needs | "Pass clock, database and mail sender from outside, so tests can replace them." |
| Domain model | Rules live beside the data they protect | "Put the rule 'an order cannot be shipped twice' into the order itself, not into three controllers." |
| Transaction script | One function for each action | "This action is simple. Use one clear function without extra layers." |
| Anti-corruption layer | A translator to a foreign system | "Translate the old system's names and codes at the border. They must not appear in our code." |
| Repository | A door to stored objects | "Offer only the queries the business needs, not a general query builder." |

Use strong separation when rules are complex and live long. For a simple form that saves data, three extra layers only hide the code.

## Communication between parts

| Way | Good for | Danger |
|---|---|---|
| Direct function call | Parts in one program | Hidden dependencies |
| HTTP or RPC | Question with immediate answer | Chains of waiting, partial failure |
| Message queue | Work for one receiver, later | Duplicates, growing queue |
| Publish and subscribe | Many receivers for one event | Nobody knows who depends on it |
| Event stream | Ordered history, many readers | Order only inside a partition |
| Shared database | Simple reports | Every change can break others |
| File exchange | Old partners, large batches | Half files, wrong format, late errors |

| Term | In simple words | Say this in your prompt |
|---|---|---|
| Synchronous | Sender waits | "Which of these calls must the user wait for? Move the others to the background." |
| Asynchronous | Sender continues | "Show how the user sees 'in progress', 'done' and 'failed'." |
| Idempotency | Doing it twice has the effect of once | "Give each command an ID. A repeated command returns the first result." |
| At-least-once delivery | A message may come again | "Assume duplicates and changed order. Prove with a test that the result stays correct." |
| Backpressure | Slow down the sender | "What happens when producers are faster than consumers for one hour? Set limits and an alarm." |
| Dead letter queue | Place for messages that always fail | "After [n] tries put it aside, alert someone, and describe how to repair and replay it." |
| Circuit breaker | Stop calling a broken service | "After repeated failures stop for a while, use the reduced mode, then test carefully." |
| Bulkhead | Separate limits so one part cannot take all | "Give reports their own worker and connection limit, so they cannot block orders." |
| Contract test | Both sides agree on the format | "Write tests from the consumer's view and run them in the provider's build." |
| API gateway | One entrance for many services | "Put only routing, identity check and limits there. No business rules." |

## Data across parts

| Term | In simple words | Say this in your prompt |
|---|---|---|
| Data ownership | One part may change it | "For each data item name exactly one owner. Everybody else gets a copy or asks." |
| Eventual consistency | Correct after a short time | "Say how long it may take, what the user sees meanwhile, and how differences are found." |
| CQRS | Separate ways to change and to read | "Use separate read views only for [screen] because its query is different. Keep one database at first." |
| Event sourcing | Store every change, calculate the state | "Explain why the full history is a business need here. Show versioning of events and how to delete personal data." |
| Saga | Several steps, with an undo for each | "Write the saga with each step, its undo, its time limit and what happens if the undo fails." |
| Outbox | Save data and the message together | "Write the event into an outbox table in the same transaction. A separate worker sends it." |
| Two-phase commit | All systems agree or none | "Avoid it unless all systems support it and we accept blocking. Show the alternative." |
| Reconciliation | Compare both sides regularly | "Every night compare our records with the partner's and list differences with a repair step." |
| Projection | A prepared view for reading | "Make it possible to delete and rebuild this view from the source." |

```text
 The problem                         The outbox
 save order    ok                    one transaction:
 send event    CRASH                   save order + save event row
 -> others never hear of it          worker reads row -> sends -> marks sent
                                     -> may send twice, receiver ignores copies
```

**When these patterns are wrong:** CQRS for simple lists. Event sourcing only because "history is nice" (an audit table is enough). A saga where one database transaction would do. Each adds states that must be explained, tested and repaired.

## Design patterns worth knowing

A pattern is a name for a known solution. Start with the problem. If a plain function solves it, use that.

| Pattern | Problem it solves | Wrong when |
|---|---|---|
| Strategy | Several ways to do one thing | There is only one way |
| Adapter | Two interfaces do not fit | You own both sides and can change one |
| Facade | A complicated part needs a simple door | It becomes a second copy of everything |
| Factory | Creation is complicated or varies | `new` or a simple function is clear |
| Observer or events | Others react to a change | The order or result matters |
| State machine | An object has fixed stages | There are two simple states |
| Decorator | Add behaviour such as logging or caching | Five layers hide what happens |
| Command | Actions are stored, undone or repeated | A direct call is enough |
| Template or hook | Same process with some different steps | Inheritance becomes deep |
| Builder | Many optional values | An options object is clearer |
| Singleton | Exactly one object | It hides global state and makes tests difficult |
| Null object | Avoid repeated empty checks | It hides a real error |

State machines deserve special attention, because many business bugs are forbidden changes of state. **Say:** "List all states of [thing], the allowed changes, who may cause each, and what happens on every forbidden change. Then test the complete table."

```text
 draft -> placed -> paid -> shipped -> delivered
            |         |                   |
            v         v                   v
        cancelled  refunded  <-------  returned
```

## Many customers in one system (multi-tenancy)

| Model | Good | Risk |
|---|---|---|
| Shared tables with a tenant ID | Cheap, easy to update | One forgotten filter shows foreign data |
| Separate schema for each tenant | Better separation | Many migrations |
| Separate database for each tenant | Strong separation, own backup | More cost and operations |
| Separate installation | Highest separation | Versions drift apart |

**Say:** "Use shared tables. The tenant comes only from the signed-in session, never from the request. Enforce it in one central place and, if the database supports it, with row-level rules. Test every endpoint with two tenants. Include caches, files, search, background jobs, exports and logs."

Also decide: limits so that one customer cannot slow the others, settings for each customer, moving a large customer to its own database, export and deletion when a customer leaves.

## Designs for large systems

1. **Estimate first.** Users, requests at the peak, data per year, largest object. Rough numbers are enough to reject wrong designs.
2. **Find the bottleneck.** A system is as fast as its slowest necessary step.
3. **Copy stateless parts.** Keep sessions and files outside the process, so any copy can answer.
4. **Read copies** help reading, not writing, and may be behind.
5. **Partitioning (sharding)** comes late. Choose a key that spreads the load and keeps common questions inside one part. Changing it later is painful.
6. **Plan for hot spots:** one famous user, one popular product, one large customer.
7. **Several regions:** decide for each data item where it is written, how conflicts are solved and where it may legally be.
8. **Reduce the area of damage:** cells, separate limits, gradual release.

| Case | Design question that decides everything |
|---|---|
| Ticket sale | How do we guarantee that one seat is sold once, during a rush? |
| Chat | How do messages keep their order and arrive after a disconnection? |
| Bank ledger | How do we prove that no money appears or disappears? |
| Social feed | Prepare feeds when writing, or collect when reading? |
| Ride matching | How fresh must positions be, and what if two drivers accept? |
| Video platform | How do processing and delivery scale separately? |
| Factory sensors | What do we do with late, missing and impossible values? |
| Hospital record | Who may see what in an emergency, and how is that recorded? |

For a ledger: never change old lines. Add correcting lines, with every booking having two sides that sum to zero.

## Changing an old architecture

| Term | In simple words | Say this in your prompt |
|---|---|---|
| Strangler pattern | New parts slowly surround the old system | "Choose one small function, route it to the new part, compare, then take the next." |
| Branch by abstraction | Put a switchable door before the part | "Add an interface, move all callers to it, then replace what is behind it." |
| Parallel run | Old and new calculate together | "Run both for [time], use the old result, and report every difference." |
| Feature flag | Turn a function on for some users | "Add a flag with an owner and a removal date. Test both positions." |
| Cutover plan | The minutes of the change | "Write the timetable, checks, decision points and the last moment at which we can go back." |

A complete rewrite is right only when the old system cannot be changed in pieces, its behaviour is known, and the business can wait. Old code contains many forgotten rules.

## A method for any design

1. Write goals, never-rules, and three ordered qualities with numbers.
2. List business areas, their data and one owner for each.
3. Walk the three most important actions through the parts. Then do it again with a failure at every arrow.
4. Make two different designs. Compare them against the quality scenarios.
5. Test the riskiest point with a small experiment.
6. Record the decision, its price and when to look at it again.
7. Protect the borders with automatic checks.

## Common mistakes

- Choosing the technology before knowing the qualities.
- Preparing for millions of users while there are none.
- Copying a famous company without having its problem.
- Two parts write the same data.
- A "common" module that everything depends on.
- Assuming that the network is reliable, fast and safe.
- Diagrams that show only the successful path.
- Hidden business rules in the database, the queue settings and the frontend at the same time.
- No plan for switching off, moving or deleting.

## Ready prompts

**Design from the start**
```text
System: [description]. Users and load: [numbers or best guess]. Team: [size, skills].
Limits: [law, budget, existing systems]. Do not write code.
1. Propose the three leading qualities with testable scenarios.
2. Cut the system by business area; name the owner of every data item.
3. Compare two designs, one of them the simplest that could work.
4. Walk [most important action] through both, with a failure at every arrow.
5. Recommend one, say what we give up, and write the ADRs.
Mark guesses and suggest a quick experiment for the biggest one.
```

**Attack my architecture**
```text
Here is my design: [text or files]. Act as a critical principal engineer.
Find: single points of failure, unclear data owners, chains of waiting calls, lost or
duplicate messages, places where one customer could see another's data, unnecessary
parts, and costs that grow too fast. For each: exact situation, harm, smallest improvement.
Also tell me which parts I should remove.
```

**Should we split it?**
```text
We consider taking [part] out of our application. Study its callers, data, transactions,
release rhythm and load in the real code. Give evidence for and against. Compare: leave
it, make a clear module inside, or create a service. List what we must be able to operate
first.
If the answer is "do not split", say so and show the smallest improvement.
```

**Several steps across systems**
```text
The process [name] touches [systems]. Design it so that a crash at any point is
repairable.
Show the states, allowed changes, who owns the process, time limits, duplicate handling,
undo for each step, what the user sees meanwhile, and the nightly comparison.
Then write the test list with a crash after every single step.
```
