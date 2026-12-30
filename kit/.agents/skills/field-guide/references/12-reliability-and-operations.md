# 12. Reliability and operations

Reliable software does what users need, again and again, even when parts of it fail. You cannot prevent every failure. You can decide in advance how the system behaves, how fast you notice, and how fast users are helped. This chapter covers the signals, the promises, the protection patterns and the human side: incidents, runbooks and on-call.

## See what is happening

| Signal | Answers | Good for | Weak at |
|---|---|---|---|
| Metric | How much, how often? | Alerts, trends, cheap storage | Explaining one case |
| Log | What exactly happened here? | Details, audit | Volume and cost |
| Trace | Where did the time go? | Many services | Needs code in every part |
| Profile | Which code uses CPU or memory? | Slow programs | Business questions |
| Synthetic check | Can a user do it now? | Early warning, low traffic | Only the paths you wrote |
| Real user data | What do real devices feel? | Web and phone speed | Privacy needs care |

| Term | In simple words | Say this in your prompt |
|---|---|---|
| Observability | You can answer new questions from outside | "Add enough signals to answer: which users are affected, since when, and by which change?" |
| Structured log | Log lines as named fields | "Log as structured fields: time, level, service, version, request ID, action, result, duration." |
| Correlation ID | One ID that follows a request | "Create a request ID at the entrance and pass it to every service, job and log line." |
| Trace and span | The full trip, and one part of it | "Trace the main journey with OpenTelemetry, including database, queue and outside calls." |
| Percentile | The value most users are better than | "Report p50, p95 and p99, not only the average, and show the number of requests." |
| Cardinality | How many different label values exist | "Do not use user IDs or full addresses as metric labels. Put them in logs or traces." |
| Sampling | Keep only a part | "Keep all errors and slow traces, and a small share of normal ones." |
| Golden signals | Traffic, errors, delay, fullness | "Build one dashboard for each service: traffic, errors, delay, saturation, and last release." |

**Why averages lie.** Ten requests: nine take 0.1 s and one takes 9 s. The average is about 1 s, a value nobody experienced. The slowest one is often your biggest customer, because that person has the most data.

## Make a promise and measure it

| Term | In simple words | Say this in your prompt |
|---|---|---|
| SLI | A measured number about user experience | "Define the SLI as good requests divided by valid requests, measured as near to the user as possible." |
| SLO | The goal for that number | "Suggest an SLO for [journey] over 28 days, based on user need and our past data." |
| SLA | A contract with a penalty | "Keep the SLA easier than our internal SLO, and let a lawyer check it." |
| Error budget | The failure we allow | "Show how much error budget is used, and what we do at 50% and 100%." |
| Burn rate | How fast the budget is used | "Alert on a fast burn at once and on a slow burn with a ticket." |

**What the numbers mean for 30 days (43,200 minutes):**

| Goal | Allowed total stop |
|---|---|
| 99% | 432 minutes, about 7.2 hours |
| 99.9% | 43.2 minutes |
| 99.99% | about 4.3 minutes |
| 99.999% | about 26 seconds |

Two facts change plans. First, if a request needs five services one after another and each has 99.9%, together they reach only about 99.5% (0.999 x 0.999 x 0.999 x 0.999 x 0.999). Second, at 99.99% a person cannot react in time, so recovery must be automatic.

**Method: a first SLO**
1. Choose the 1 to 3 journeys that matter most, such as "pay" or "open a file".
2. Say what "good" means: correct answer within a time.
3. Measure for some weeks. Do not invent a number.
4. Choose a goal at which most users are happy. 100% is the wrong goal.
5. Agree what happens when the budget is empty: reliability work comes before new functions.

## Alerts that people trust

| Term | In simple words | Say this in your prompt |
|---|---|---|
| Symptom alert | The user has a problem | "Wake someone only for user harm, such as failed payments, not for high CPU alone." |
| Actionable | Somebody can do something now | "For each alert give meaning, user effect, first check, first action and runbook link." |
| Alert fatigue | Too many alarms, nobody reacts | "List alerts of the last month that led to no action, and delete or change them." |
| Dead man's switch | An alarm when signals stop | "Alert if the backup, job or monitoring itself has not reported in time." |
| Severity | How bad it is | "Define severities by user effect, with the reaction and who is informed." |

| Level | Example | Reaction |
|---|---|---|
| 1 | Main journey down, data lost or leaked | Now, any hour, several people |
| 2 | An important part is broken, or very slow | Now or within the hour |
| 3 | Few users, or a way around exists | Working hours |
| 4 | Small mistake | Normal task list |

## Protect the system from itself

```
 Request -> rate limit -> queue with a maximum -> worker pool
                                                    |
                                       timeout + retry + breaker
                                                    |
                                              other service
                                                    |
                                           fallback if it fails
```

| Term | In simple words | Say this in your prompt |
|---|---|---|
| Timeout | Stop waiting | "Set connect and total timeouts for every call, from its measured p99, not the library default." |
| Deadline | The remaining time for the whole request | "Pass the deadline on, and stop work when the user is no longer waiting." |
| Retry with jitter | Try again, at random moments | "Retry only safe, temporary errors, at most [2] times, with growing random waits." |
| Retry budget | A limit for all retries | "Limit retries to [10%] of requests, and retry at only one layer." |
| Circuit breaker | Stop calling a broken service for a while | "Open the breaker after [rule], test with a few calls, and show its state in metrics." |
| Bulkhead | Separate rooms, so one leak does not sink the ship | "Give each dependency its own connection pool, so a slow one cannot use all threads." |
| Backpressure | Tell the sender to slow down | "Limit the queue. When it is full, refuse early with a clear message instead of growing." |
| Load shedding | Drop less important work | "Under pressure, refuse reports and previews first. Keep sign-in and payment." |
| Rate limit | A maximum for each user | "Limit by account and by IP, return 429 with the waiting time, and explain the numbers." |
| Idempotency | Repeating has no second effect | "Accept an idempotency key, store the first answer, and return it for a repeat." |
| Dead letter queue | A place for messages that fail | "After [5] tries, move the message aside with its error, alert, and offer a safe replay." |

**Typical failure: the retry storm.** Three layers each tried up to 3 times. One user request could become 27 calls to the weakest service. It was slow for a moment, and the retries kept it down. *Fix:* retry at one layer only, random waits, a retry budget and a breaker.

**Typical failure: everything waited for the recommendations.** The product page called a small service without a timeout. That service hung, all threads waited, and the shop stopped. *Fix:* short timeout, separate pool, and a page without recommendations.

**Typical failure: the crowd after the repair.** After a stop, all clients reconnected in the same second and brought the system down again. *Fix:* random reconnect waits, warm caches first, and let users in step by step.

## Work well with less

Decide for each dependency:

| If this fails | Level 1: still good | Level 2: limited | Level 3: stop honestly |
|---|---|---|---|
| Search | Older index | Simple list by category | "Search is not available" |
| Recommendations | Saved popular items | Hide the part | |
| Payment provider | Second provider | Keep the order, pay later | Do not say it was paid |
| AI model | Smaller model | Rules, or work by hand | Say it clearly |
| Main database | Read copy, reading only | Cached public pages | Status page |

| Term | In simple words | Say this in your prompt |
|---|---|---|
| Graceful degradation | Less function instead of none | "For each dependency define the fallback, the message to the user and the way to test it." |
| Fail open / fail closed | On error, allow or refuse | "Permission and payment checks fail closed. For optional parts explain the choice." |
| Stale data | Old but useful | "Show saved data with its time when the source is down. Never do this for balances." |
| Read-only mode | Look, but do not change | "Add a read-only mode with a banner that we can turn on during migrations and incidents." |

A fallback that is never used is probably broken. Use it regularly on purpose.

## Handle an incident

**Roles:** one person leads and decides, one or more repair, one informs others, one writes the timeline. In a tiny team one person can have several roles, but say which.

**Method**
1. **Notice and say it aloud.** "This is an incident, level 2, I lead."
2. **How big?** Which users, since when, what changed last?
3. **Help users first.** Go back, switch off, add capacity, move traffic. The cause can wait.
4. **Change one thing at a time,** and write down when.
5. **Inform** at fixed times, even if nothing is new: what is affected, what users can do, next update.
6. **Confirm** with user numbers, not only green servers. Watch for a while.
7. **Close,** keep logs and evidence, and plan the review.

If an attacker may be involved: save evidence before cleaning, use a separate way to communicate, and bring in security and legal help. There may be a legal deadline for informing people.

| Term | In simple words | Say this in your prompt |
|---|---|---|
| Mitigation | Reduce harm now | "Give me the fastest safe way to help users first, then the search for the cause." |
| Timeline | What happened when | "Build a timeline from logs, releases and messages in UTC. Mark facts and guesses." |
| Status page | Public information | "Write a status text in simple words: what users notice, what to do, next update time." |
| Blameless review | Look at the system, not at a guilty person | "Write a blameless review: effect, timeline, causes, what helped, actions with owner and date." |
| Contributing factors | There is rarely one cause | "List what caused it, what hid it, and what made it last longer." |

**Good actions change the system.** "Be more careful" is not an action. "The tool refuses to delete a database with recent traffic" is one. Choose a few actions that will really be done.

## Survive a disaster

| Term | In simple words | Say this in your prompt |
|---|---|---|
| RPO | How much data, in time, may be lost | "State the RPO for each kind of data, and prove that the backup schedule meets it." |
| RTO | How long until it works again | "State the RTO, and measure it in a real restore exercise." |
| Point-in-time recovery | Go back to a chosen minute | "Enable point-in-time recovery, and practise restoring to just before a wrong delete." |
| Immutable backup | Cannot be changed or deleted | "Keep one copy in another account that our normal administrators cannot delete." |
| Failover / failback | Switch over, and return | "Describe who decides, what is lost, how we avoid two active masters, and the way back." |

**A replica is not a backup.** A wrong delete is copied to the replica within moments.

| Need | Typical solution |
|---|---|
| Hours lost and a day of stop are acceptable | Daily backup, tested restore |
| Minutes lost, some hours of stop | Continuous log backup, infrastructure as code |
| Seconds lost, minutes of stop | Warm second system, automatic checks |
| Nearly nothing | Several active zones, synchronous copies, expert team |

**Restore exercise**
1. Choose a random backup. 2. Restore into an empty, separate place. 3. Start the app with it. 4. Compare counts, sums and the newest record. 5. Measure the time. 6. Check that keys and passwords for the restore are available when the main system is gone. 7. Write down what was missing.

## Test the bad days

| Test | Question | Rule |
|---|---|---|
| Load | Does it hold the expected traffic? | Realistic data and actions |
| Stress | Where does it break, and how? | It should refuse, not collapse |
| Spike | What if everyone arrives at once? | Include empty caches |
| Soak | Does it stay healthy for hours? | Watch memory, disk and connections |
| Chaos | Does our protection work? | Small area, stop button, people ready |
| Game day | Do people know what to do? | Use the runbook, find its holes |

**Method: a chaos experiment**
1. Describe normal with a number. 2. Predict: "If one cache node stops, errors stay under 0.1%." 3. Start in a test system. 4. Limit the affected area and prepare the stop. 5. Do it, compare, and repair. 6. Only then consider live.

**Trap in load tests: coordinated omission.** If your test tool waits for each answer before sending the next request, it sends less exactly when the system is slow, and the result looks too good. Send at a fixed arrival rate.

Test only systems you own, and check the provider's rules first.

## Runbooks and on-call

A runbook must work for a tired person at night who has not seen this service before.

```text
Alert: [name]                      Severity: [level]    Owner: [team]
Meaning for users: ...
Check first: 1) dashboard link  2) last release  3) dependency status
If [sign A]: do [exact command]. Expected result: ...
If [sign B]: do [exact command]. Expected result: ...
Danger: never do ... because ...
Not solved in [15] minutes: call [role].
```

| Term | In simple words | Say this in your prompt |
|---|---|---|
| On-call | The person who reacts now | "Plan a fair rotation with a second person, handover notes and rest after a bad night." |
| Toil | Repeated work by hand | "List repeated manual tasks by hours each month, and automate the largest safe one." |
| Capacity plan | Room for growth | "Show current use, growth and the date when each limit is reached, including quotas." |
| Expiry watch | Things that end silently | "Watch certificates, domains, keys, licences, free plans and quotas, and warn weeks ahead." |

| Team | Reasonable on-call |
|---|---|
| One person | Few alerts, honest support hours, automatic restart |
| Small company | Rotation for level 1 only, managed services |
| Large | The team that builds it also runs it, with time and pay for it |

## Common mistakes

- Monitoring the servers but not the user's journey.
- Adding dashboards after every incident, and no repairs.
- No timeout, or 30 seconds everywhere by default.
- Retrying a payment without an idempotency key.
- Health checks that say "fine" while the main function fails.
- Copies in several zones that all need one part in one zone.
- Backups that were never restored.
- Searching for the cause while users wait, although going back takes one minute.
- A runbook inside the system that is down.
- An SLO that nobody uses for a decision.

## Ready prompts

```text
Make [service] reliable. List every dependency in a table: what the user sees if it is slow,
down or wrong, timeout, retry rule, breaker, fallback, and how we test it.
Then find where one slow part can stop everything.
Suggest changes in order of benefit. Prove the first one by slowing the dependency down.
```

```text
Define SLOs for [product]. Main journeys: [list]. Use our data in [place] if available.
For each: SLI formula, where measured, goal and reason, allowed failure in minutes,
alerts for fast and slow burn, and what the team does when the budget is empty.
Mark every number that is only a suggestion.
```

```text
We have an incident: [what users see], since [time], last change: [change].
Lead me step by step. First ask for the 3 facts you need most.
Give the safest action that helps users now, its risk and how to undo it.
Do not run anything that changes live data without my yes. Keep a timeline.
```

```text
Write a disaster plan for [system]. Data types: [list]. Acceptable loss: [time].
Acceptable stop: [time]. Cover wrong delete, lost region, stolen administrator account,
and a provider that closes our account. For each: detection, decision, exact steps,
measured time and a practice date.
```
