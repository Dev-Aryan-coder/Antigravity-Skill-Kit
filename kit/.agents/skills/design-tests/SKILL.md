---
name: design-tests
description: Works out which test cases and edge cases matter for a piece of code, writes them, and proves that they catch real mistakes. Use when the user asks for tests, test cases, edge cases or "what can go wrong", and while building or fixing anything with rules, saved data, permissions, money or network calls.
---

# Design tests

The goal is to find where the code is wrong, not to show that it works. Do the steps in order.

## 1. Write the promises
List what must always be true, in plain sentences, from the user's request and not from the code. If you copy the promises from the code, the tests will repeat its mistakes.
- **Does:** "An order of 500 or more gets 10% off."
- **Never does:** "A coupon is never used twice by the same person." These are the most valuable.
- **When it fails:** "If the server is down, the order is not lost."

If the request does not say what should happen, take the safest choice and tell the user. Ask only when the answer changes what you build.

## 2. List everything that can change
Inputs, saved data, who is signed in, time, network, files, settings, and what happened just before. Each one is a source of cases.

## 3. Make the cases
For every item in step 2:
1. **Groups.** Split the values into groups that should behave the same. Test one from each group.
2. **Borders.** For every limit test just below, exactly on, and just above it (499, 500, 501).
3. **Nothing, one, many.** Empty, one item, several, a very large number.
4. **Wrong.** Wrong type, missing, damaged, not allowed.
5. **Order and time.** Twice, in the wrong order, two at once, stopped halfway, continued later.
6. **Combinations.** When two or three conditions work together, write a small table with every mix and the expected result.

Then open `references/edge-cases.md` in this skill's folder and read only the sections that match this work.

## 4. Choose
Score each case: how likely (1 to 3) x how bad (1 to 3).
- **6 or 9:** must have a test.
- **3 or 4:** test it when it is cheap.
- **1 or 2:** leave out.
- Lost data, leaked secrets, wrong money or access to another person's data is always tested, whatever the score.

Two cases that would fail for the same reason are one case. Keep the clearer one.

Show the result as a table: case, input or situation, expected result, score, kind of test. Write the expected result **before** running the code.

## 5. Choose the kind of test

| Question | Kind |
|---|---|
| Is this rule or calculation right? | Unit test: a plain function, no network or screen |
| Do these parts work together? | Integration test: real files, or a test database |
| Can a person do the whole job? | End-to-end: the real program or browser |
| Does it look right? | Look at screenshots at several sizes |

Use the smallest kind that can really catch the mistake. Replace only what you do not control (paid services, time, the internet). If you fake the part that can break, the test proves nothing.

## 6. Write them
- Use the project's own test tool, folder and style. If it has none, use the one built into the language, or tell the user before adding one.
- One behaviour for each test. The name says the promise: "a coupon cannot be used twice", not "test coupon 2".
- Prepare, act, check. Check exact values, not only "no error".
- After a failure, also check what must **not** have changed: nothing saved, nothing sent, nothing deleted.
- Tests must not depend on each other, today's date, the internet or random values. Pass in a fixed time.
- **Two at once:** starting two calls together is not enough, because the first may finish before the second begins. Make both reach the check before either may continue: the fake reads the old value first, then waits until both calls have read it (with a short time limit, so that correct code that lets only one in does not hang).
- Use temporary folders and invented data. Never use real accounts, real secrets or the live database.

## 7. Prove that the tests work
A test that has never failed is not proven.
- **Bug:** the test must fail on the old code and pass on the new code.
- **New feature:** for the most important tests, break the code on purpose (change `>=` to `>`, or remove the check). The test must fail. Then undo exactly that edit and run everything again.
- If the test still passes with broken code, fix the test.
- Compare the result with what you predicted. A test you expected to fail but that passes is as important as a failure: find out why.
- If you cannot run the tests, say that they are not proven and give the user the exact command.

## 8. When a test fails
Read the whole message. Decide which one is wrong: the code, the test, or the promise. Never change the expected value only to make it pass. If a test fails only sometimes, find out why. Do not just run it again.

## 9. Try it by hand
Automatic tests find only what you thought of. Use the real thing for a few minutes: click twice, go back, refresh, paste strange text, turn off the network. Turn each problem you find into a test.

## Stop when
- every promise has a test,
- every "always tested" and 6 or 9 case has a test,
- the most important tests were seen failing, and
- a new idea for a case would fail for the same reason as one you already have.

## Report
Say how many tests ran, passed and failed, which bugs they found, which tests you saw fail on purpose, and **what is not tested and why**.
