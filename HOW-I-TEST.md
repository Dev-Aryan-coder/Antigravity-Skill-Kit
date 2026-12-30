# How I think about testing

This is the method behind the `/design-tests` skill. The examples marked **CodeRoof** are real tests in your extension.

## The main idea

A beginner asks: *"Does it work?"*
A tester asks: *"In which situation is it wrong?"*

If you try to show that it works, you choose easy inputs without noticing. If you try to break it, you find the bugs before your users do.

## Step 1: Write promises, not tests

Before any test, I write what must always be true. There are three kinds:

| Kind | Question | CodeRoof example |
|---|---|---|
| **Does** | What should happen? | The report contains only agreed answers |
| **Never does** | What must never happen? | It never overwrites a decision the user made |
| **When it fails** | What if something breaks? | A damaged ledger is restored from its backup |

"Never" promises are the most valuable, and the easiest to forget, because nobody asks for them.

I take promises from **your request**, not from the code. If the code is wrong and I copy it, the test will be wrong in the same way.

## Step 2: Ask what can change

I look for everything that could be different next time:

- **Input:** what the user types or sends
- **Saved data:** empty, old, damaged
- **Person:** signed out, normal user, another user
- **Time:** expired, midnight, twice in one second
- **Outside world:** no internet, server asleep, disk full
- **History:** what happened just before

Every item on this list can hide edge cases.

## Step 3: Six ways to find cases

I don't wait for ideas. I use the same six questions each time.

| # | Way | Question | CodeRoof example |
|---|---|---|---|
| 1 | **Groups** | Which values behave the same? | Clear messages use rules, unclear ones go to the AI model |
| 2 | **Borders** | What happens at the limit? | Evidence needs at least 60% of the code lines in one file |
| 3 | **Nothing, one, many** | Empty? Huge? | A report with no agreed answers, and 5,000 saved answers |
| 4 | **Wrong** | Damaged, missing, not allowed? | Half-written last line, invalid `hooks.json` |
| 5 | **Order and time** | Twice? Two at once? Stopped halfway? | Two windows saving at the same time lose nothing |
| 6 | **Combinations** | What if two conditions are true together? | An answer the user already decided, whose code is later deleted |

## Step 4: Choose what is worth testing

You can't test everything. I give each case two numbers from 1 to 3:

**Score = how likely x how bad**

| Score | Decision |
|---|---|
| 6 or 9 | Must have a test |
| 3 or 4 | Test it if it is quick |
| 1 or 2 | Skip |

**Always tested, whatever the score:** lost data, leaked secrets, wrong money, seeing another person's data.

If two cases would fail for the same reason, I keep one.

## Full example: a coupon

You ask: *"Add a coupon. 10% off for orders of ₹500 or more. Valid until 31 December. Once per user."*

**Promises**
1. Orders of ₹500 or more get 10% off.
2. Smaller orders get nothing.
3. It stops working after 31 December.
4. One person can never use it twice.
5. If payment fails, the coupon is not used up. *(You did not say this. I noticed it by asking "what if it fails?")*

**Cases**

| Case | Situation | Expected | Score |
|---|---|---|---|
| Normal | ₹1,000 | ₹900 | 9 |
| Just below | ₹499 | No discount | 6 |
| **On the border** | ₹500 | ₹450 | 9 |
| Just above | ₹501 | ₹450.90 | 6 |
| Empty cart | ₹0 | No discount, no crash | 4 |
| Last moment | 31 Dec, 23:59:59 in India | Works | 6 |
| Expired | 1 Jan, 00:00:00 in India | "Coupon expired" | 6 |
| Used again | Same user, second order | Refused | 9 |
| **Double click** | Two requests at the same moment | Only one gets it | Always |
| Payment fails | Pays again later | Coupon still works | 6 |
| Changed request | The browser sends `"price": 1` | The server uses its own price | Always |
| Typing | `" save10 "` | Same as `SAVE10` | 4 |

**What the typical first version gets wrong**
- It writes `> 500` instead of `>= 500`. Only the ₹500 case finds it.
- It checks "already used?" and then saves. Two clicks can both pass the check. Only the double click case finds it.
- It uses the server's time zone, so the coupon ends 5.5 hours late for India on a UTC server.

If you test only ₹1,000, **all three bugs stay hidden**.

**Questions this raises:** Is the limit checked before or after delivery cost? How is ₹450.90 rounded? Finding these before coding is half of the value of testing.

## Step 5: The right kind of test

| Kind | Checks | Speed | How many |
|---|---|---|---|
| **Unit** | One rule or calculation | Very fast | Many |
| **Integration** | Parts together, real files or database | Medium | Some |
| **End-to-end** | A person's whole job in the real program | Slow | Few |
| **Looking** | Design and layout | By eye | Every screen change |

CodeRoof uses all four. Most tests check rules, some run the built hook as Antigravity would, a smoke test starts a real editor, and screens are checked by measuring and looking.

**Be careful with fakes.** I fake things we don't control, such as an AI server. If you fake the part that can break, the test proves nothing.

## Step 6: Test the test

A test that has never failed may be checking nothing.

- **For a bug:** it must fail on the old code and pass on the new code.
- **For a feature:** I break the code on purpose, for example `>=` to `>`. If the test still passes, the test is bad.

**This really happened while making this guide.** I gave Antigravity the coupon code above with three hidden bugs. It described the double click bug correctly and wrote a test for it, but the test **passed** on the broken code. Its fake database let the first click finish before the second one started, so the two clicks never met. The test looked perfect and checked nothing. I found it only by running it on code that I knew was broken. The skill now warns about this.

## Step 7: When something fails

There are three possibilities: the **code** is wrong, the **test** is wrong, or the **promise** is wrong. I decide which before I change anything. Changing the expected number until it turns green only hides the bug.

## Step 8: Use it by hand

Tests find only what somebody thought of. Real use finds the rest. Two CodeRoof tests exist because of this:

- Messages sent while recording was **paused** were saved after resuming. It was found in a live test.
- **Bold text with code inside** looked wrong. It was seen in the first real PDF.

Each became a permanent test, so the same bug can't come back unnoticed.

## When do I stop?

- Every promise has a test.
- Every serious case has a test.
- I saw the most important tests fail on purpose.
- New ideas would fail for the same reason as an existing test.

Then I say **what was not tested**. Passing tests mean "no bug found in these cases", not "no bugs".

## Use it in Antigravity

**Before building**
```
/design-tests List the promises and edge cases for [feature]. Show me the table first. Do not write code yet.
```

**For code you already have**
```
/design-tests Check [file or feature]. Find cases that break it, write tests, and show me which ones fail.
```

**When you don't trust the tests**
```
/design-tests Break the code on purpose in the 3 most important places. Do the tests notice? Undo each change afterwards.
```

**Before a demo**
```
/design-tests What are the 5 most likely things to go wrong in front of judges? Try each one in the running app.
```

Read the table yourself. You know your users, so ask: *"What would a real person do that is missing here?"*
