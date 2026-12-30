# Example: a large project planned with this kit

A national blood network: 3,000 hospitals and blood banks, 2 million donors. Antigravity wrote these files alone from one message, [PROMPT.txt](PROMPT.txt), which is Prompt 2 of the kit filled in. No app was built.

Read them in this order:

1. [PLAN.md](PLAN.md): needs, decisions and 8 phases
2. [ARCHITECTURE.md](ARCHITECTURE.md): load calculation, 3 compared designs, failure table
3. [THREAT-MODEL.md](THREAT-MODEL.md): 13 threats, each with a protection and a test
4. [AI-AND-CLOUD.md](AI-AND-CLOUD.md), [DECISIONS.md](DECISIONS.md), [COMPLIANCE-AND-RISKS.md](COMPLIANCE-AND-RISKS.md)

## What to copy from it

- Phase 1 contains every main action in simple form, not only a login.
- Each "must never" rule has a number, a phase and a test.
- Limits are written as numbers: "add a cache when search is slower than 600 ms".
- It lists what it isn't sure about.

## What not to trust

- **Prices, laws and versions are not checked.** The files say "verified", but Antigravity mostly read search summaries and gave almost no links. The kit now demands a link beside each fact.
- It is a plan on paper. The load numbers marked *(guess)* are guesses.
- It is not legal or medical advice.
