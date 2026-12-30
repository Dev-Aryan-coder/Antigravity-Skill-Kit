# 19. Testing and quality

Testing answers one question: where could this be wrong? Quality is wider. It also means that the right thing was built, that people can use it, and that the team can change it safely. The skill `design-tests` explains how to find cases. This chapter explains the many kinds of tests, when each one is worth its cost, and how large teams keep quality without becoming slow.

## 1. Choose the right mix

```
            /\        few    end-to-end: the whole journey
           /  \
          /----\      some   integration and contract: parts together
         /      \
        /--------\    many   unit and property: rules, very fast
       /----------\
        static checks: types, lint, format (on every save)
```

The pyramid is a helpful picture, not a law. A program full of rules needs many unit tests. An app that mostly connects services needs more integration tests. Ask: **which cheapest test would really catch this mistake?**

| Your system | Put most effort into |
|---|---|
| Rules, prices, permissions | Unit and property tests |
| CRUD app with a database | Integration tests with the real database type |
| Many services | Contract tests, a few end-to-end journeys |
| Design-heavy website | Visual, accessibility and real device checks |
| Data pipeline | Data checks, small known examples, full comparison |
| AI feature | A judged example set, rules, limits, human review |
| Old code without tests | Tests that describe today's behaviour, before any change |

## 2. Kinds of tests for correct behaviour

| Term | In simple words | Say this in your prompt |
|---|---|---|
| Static check | The tool reads code without running it | Turn on strict types and lint for changed files. Fix the causes, and do not silence warnings without a reason. |
| Unit test | One small rule alone | Test each rule of [feature] as a pure function: normal, border, wrong input. No network, clock or database. |
| Integration test | Several real parts together | Test the endpoint with a real temporary [database], including constraints, transactions and rollback. |
| Contract test | Two programs agree on the format | Write a contract between [consumer] and [provider], and fail the build if a change breaks it. |
| End-to-end test | A whole journey like a user | Automate only the five most important journeys, with stable selectors and fresh test data. |
| Smoke test | Is it alive? | After each deploy, check start, sign-in and one read and one write with a test account in under a minute. |
| Regression test | An old bug stays away | Reproduce the bug in a test that fails now. Then fix it and keep the test. |
| Snapshot test | Compare with a saved result | Use snapshots only for small stable output. Review each difference, and never update all without reading. |
| Property test | A rule for thousands of random inputs | State rules that are always true, such as decode(encode(x)) = x, and test them with generated input. |
| Table test | One test, many rows | Put input and expected result into one readable table, including the exact limits. |
| Mutation test | Break code to test the tests | Run mutation testing on [module]. Show changes that no test noticed, and add only meaningful tests. |
| Fuzz test | Strange input to find crashes | Fuzz our own [parser] locally with time and memory limits. Save each crashing input as a regression test. |
| Characterisation test | Writes down what old code does | Before restructuring, record the current behaviour of [module], also the odd parts, and mark likely bugs. |
| State machine test | Tests allowed steps | List states and allowed changes of [order]. Test every allowed change, and that all others are refused. |
| Concurrency test | Two things at once | Make both requests reach the check before either writes. Prove that only one succeeds. |

## 3. Kinds of tests for strength and people

| Term | In simple words | Say this in your prompt |
|---|---|---|
| Load test | The expected crowd | Simulate [number] users with a realistic mix on the test system. Report p50, p95, p99, errors and limits. |
| Stress test | More than expected | Raise the load until it breaks. Tell me what breaks first, and whether it recovers alone. |
| Spike test | A sudden crowd | Jump from normal to ten times the load for five minutes, and check queues, limits and recovery. |
| Soak test | Many hours | Run normal load for [hours], and watch memory, connections, disk and response time. |
| Chaos test | Break a part on purpose | In the test system, stop [service] during a journey. Prove what the user sees and that no data is lost. |
| Recovery test | Can we come back? | Restore the backup into a new place, measure the time, and compare counts and important totals. |
| Accessibility test | Usable by everyone | Run an automatic check, then test keyboard, screen reader, zoom and contrast by hand. List what tools cannot see. |
| Visual test | Did the picture change? | Compare screenshots at four widths with fixed data, fonts and time. Ignore only named moving areas. |
| Compatibility test | Other devices | Make a small device and browser list from real usage, and test the main journey on each. |
| Usability test | Watch real people | Write three tasks for five people from the target group. Do not help them. Note where they stop. |
| Security test | Misuse is refused | Test sign-in, permission, limits and unsafe input, only on our own test copy. |
| Localisation test | Other languages | Test long German words, right-to-left text, other dates, numbers and names. |
| Exploratory test | A curious person with a goal | Explore [area] for 30 minutes with the goal [risk]. Write path, surprise and question. |
| UAT | The customer says yes | Write acceptance steps in the customer's words. They run them with their own examples and sign. |

## 4. Good test design

A good test is a small story: **given** a situation, **when** something happens, **then** this is true. It fails for one reason, and its name explains the broken promise.

| Term | In simple words | Say this in your prompt |
|---|---|---|
| Acceptance criteria | Conditions for "yes, done" | Write given-when-then criteria for [need] before coding, with one failure and one permission case. |
| Test data builder | A helper that makes valid data | Create builders with sensible defaults, so that each test shows only the values that matter. |
| Fixture | Prepared state | Keep fixtures small and invented. Every test makes or resets its own state. |
| Fake | A simple working replacement | Use an in-memory fake for [service] that also copies its errors and limits. |
| Stub | Fixed answers | Stub the provider with one success, one refusal, one timeout and one damaged answer. |
| Mock | Checks that a call was made | Use mocks only where the call itself is the result, such as sending one email. |
| Sandbox | The supplier's test system | Test the real connection in the provider's sandbox daily, not in every fast test. |
| Test container | A real service for a short time | Start the same database version as live in a temporary container for integration tests. |
| Fake clock | Controlled time | Pass the clock into the code. Test the second before, at and after the limit, in the user's time zone. |
| Golden file | A checked reference output | Compare the created report with a reviewed reference. Show the difference in readable form. |
| Oracle | How we know what is right | Say where the expected result comes from: a rule, a second method, a known example or a person. |

**Test data and privacy.** Do not copy live personal data to a test system. Make artificial data with the same shape: missing values, long names, old records, heavy users. If real data is truly needed, get approval, reduce it, mask it, limit access and set a deletion date.

**Where to cut with fakes**

```
 our code | our adapter  ||  outside service
 real     | real         ||  fake in fast tests
                         ||  sandbox in a slower scheduled test
```

Fake only at the outside border. If you fake your own classes everywhere, the tests know the inside of the code and break at every restructuring.

## 5. Flaky tests and coverage

A **flaky** test sometimes passes and sometimes fails without a change. It is dangerous because the team learns to ignore red.

| Cause | Sign | Fix |
|---|---|---|
| Fixed waiting time | Fails on slow machines | Wait for a visible condition, with a maximum |
| Shared data | Fails in another order | Own data for each test, clean isolation |
| Real clock or zone | Fails at night or month end | Controlled clock |
| Real network | Fails on some days | Fake it, test the sandbox separately |
| Random values | Cannot be repeated | Print and reuse the seed |
| Real race in the product | Rare failure, looks random | Fix the product, do not repeat the test |

Method: note it, repeat it many times to measure, find the cause, repair. If it must be switched off, give it an owner and a date. Automatic repeating may hide real bugs.

**Coverage** shows which lines ran. It does not show that a result was checked. Low coverage on important code is a warning. High coverage is not proof. Look at uncovered branches in money, permission and data code, and use mutation tests there. Do not chase 100%.

## 6. Quality gates

| Moment | Checks | Time goal |
|---|---|---|
| While typing | Types, lint, nearest tests | Seconds |
| Before merge | All fast tests, integration, build, secret and package scan, review | A few minutes |
| After merge | End-to-end, visual, wider devices | Longer, in parallel |
| Every night | Load trend, fuzz, sandbox, mutation on key parts | Hours if needed |
| Before release | Migration on a copy, way back, acceptance | Planned |
| After release | Smoke test, error rate, business numbers | Continuous |

| Term | In simple words | Say this in your prompt |
|---|---|---|
| CI | Automatic checks for each change | Create a pipeline that runs format, types, tests, scan and build in parallel, and stops the merge on failure. |
| Definition of done | The same finish line for all | Done means: criteria shown, tests pass, errors handled, docs updated, monitored, and a way back exists. |
| Code review | Another person reads it | Review for wrong results, risk and missing tests first. Leave style to the formatter. |
| Canary release | A few users first | Release to a small group. Compare errors, speed and orders with the old version, and stop automatically if worse. |
| Feature flag | Switch without a new release | Put [feature] behind a flag. Test both states, and set a date for removing it. |
| Test impact selection | Run only related tests first | Run affected tests first for speed, and still run everything before release. |
| Escaped defect | A bug found by users | For each escaped bug, say which test level should have caught it, and improve that level. |
| Static analysis baseline | Accept old warnings, stop new ones | Record today's warnings, fail only on new ones, and reduce the old list each month. |

## 7. Large and distributed systems

You cannot start one hundred services for each test. Do this instead:

1. Each service has strong tests alone, with the real database type.
2. Contract tests protect each connection. Provider and consumer share examples.
3. A few journeys run through a shared test environment, with a clear owner.
4. Events are tested for repeated, late, missing and wrong-order delivery.
5. New versions must work beside old ones, because updates never happen everywhere at the same second.
6. Safe checks run in the live system: small releases, artificial test journeys, comparison of old and new results, quick way back.

**Shadow comparison** for replacing an important part: send a copy of the input to old and new, use only the old answer, compare, explain each difference, then switch step by step. The new part must not send emails, payments or writes during this time.

| Situation | Choose | Avoid |
|---|---|---|
| 40 teams, one shared test system always broken | Contracts and short-lived environments | More tests in the shared system |
| New price engine | Old and new side by side, plus property tests | One large switch at night |
| Large database move | Count, sums, samples and comparison in both directions | "The script had no errors" |
| Regulated product | Link from need to risk to test to result | Documents written after the work |

## 8. Testing AI

The same question can give different answers, so test the **qualities** of an answer.

1. Collect real tasks: easy, hard, unclear, harmful, outside the subject, other languages.
2. Write what a good answer must contain and must never contain.
3. Check by code what code can check: structure, allowed values, sources exist, length.
4. Let people judge a sample with clear rules. Measure how often two people agree.
5. A model may help to judge, but compare its marks with human marks first.
6. Run several times. Report the rate and its uncertainty, not one lucky answer.
7. Keep a hidden set that nobody uses for improving the prompt.
8. After release, watch complaints, edits, refusals, cost and time.

| Term | In simple words | Say this in your prompt |
|---|---|---|
| Eval set | An exam for the AI | Build [30] examples from real tasks with checks for each, and run them after every prompt or model change. |
| Grounded answer | Supported by a source | Mark each claim in the answer as supported, not supported or contradicted by the given text. |
| Retrieval test | Did search find the right text? | Measure search and answer separately. For each question, note the document that should be found. |
| Red teaming | Trying to make it behave badly | In our test system, try unsafe requests and hidden orders in documents. Check that rights and limits hold. |
| Tool-use test | Did it choose the right action? | Check the tool, its input, the order, the number of steps, and that nothing happened without approval. |
| Drift | The world or model changes | Compare this month's inputs and results with the start, and alert when the difference passes [limit]. |

## 9. Testing data systems

| Term | In simple words | Say this in your prompt |
|---|---|---|
| Schema test | Right columns and types | Stop the pipeline if a needed column is missing, renamed or has another type. |
| Quality rule | Values make sense | Check empty, duplicate, range, valid links and freshness. Send bad rows aside with a reason. |
| Reconciliation | Both sides agree | Compare row counts and sums between source and target for each day, and explain each difference. |
| Idempotent run | Twice gives the same | Run the job twice for the same day, and prove that the result does not change. |
| Backfill test | Fill old days safely | Try one old day on a copy, compare, then continue in small parts with a stop button. |
| Leakage test | The future hides in training data | Prove that each training feature existed at the prediction moment, and that people are not on both sides. |

## 10. Typical failure cases

| What happened | Why the tests were silent | Fix |
|---|---|---|
| All tests passed, live orders failed | Tests used another database type | Use the live type in integration tests |
| Discount was wrong at exactly the limit | Only a normal value was tested | Border table |
| Two buyers got the last ticket | Calls ran one after another in the test | Real overlap and a database rule |
| New API broke an old phone app | Only the newest app was tested | Contract with supported old versions |
| Snapshot hid a missing total | Someone accepted 200 changes at once | Small snapshots and exact checks |
| Report wrong on the first day of a month | Tests used today's date | Fixed clock with special dates |
| AI answer looked better, but errors rose | One example was admired | Larger set, hidden set, count |

## Common mistakes
- Starting to test in the last week.
- Many end-to-end tests for rules that a unit test can check in milliseconds.
- Tests that repeat the code instead of the promise.
- Checking only "no error" and not the result.
- Mocking so much that nothing real is tested.
- Accepting flaky red results as normal.
- Making coverage a target for people.
- Leaving out migration, restore, permissions and old versions.
- Letting only the author decide that the work is good.

## Ready prompts

```text
Make a test strategy for [project] with [team size] people. List the ten most
harmful failures. For each choose the cheapest test level that catches it.
Then give: tools that fit our stack, pipeline steps with time goals, test
data, what we will not test, and the first five tests to write.
```

```text
Audit the tests of [module]. Find tests that cannot fail, repeat the code,
depend on time or order, or mock too much. Break three important rules one at
a time and show whether a test notices. Undo each break. Propose the smallest
useful improvements.
```

```text
This test is flaky: [name and output]. Do not add waiting or repeating. List
possible causes, measure how often it fails, prove the cause, and fix it. Say
clearly whether the product itself has a race.
```

```text
Create an evaluation for this AI feature: [task]. Write example types, checks
by code, a judging guide for people, a hidden set and pass limits. Include
harmful input, missing knowledge, cost and time. Do not call the paid model
before I approve the estimated cost.
```
