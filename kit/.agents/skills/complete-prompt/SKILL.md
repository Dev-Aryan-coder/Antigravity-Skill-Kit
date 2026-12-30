---
name: complete-prompt
description: Turns a short or unclear request into a complete, precise prompt with goal, users, limits, never-rules and proof. Use when the user has a rough idea, asks for a better prompt, says they do not know the right words, or a request is too vague to build safely.
---

# Complete a prompt

1. **Say back** what you understood in one sentence.
2. **Fill the six parts** from what the user said and from the project itself: goal, users, must do, must never, limits, proof. Mark each as known, assumed or missing.
3. **Find the area** and open the matching chapter of the `field-guide` skill. Look at its terms: which important ones did the user not mention because they do not know them? Choose only those that matter here.
4. **Ask** at most 5 questions that change the result. Use daily words, give 2 or 3 example answers and your recommendation. "I don't know" means that you decide and write it down as an assumption.
5. **Write the prompt** in this form, short enough to read in a minute:

```text
GOAL:
USERS:
MUST DO:
MUST NEVER:
LIMITS:
DETAILS FOR THIS AREA: (the right expert terms, each with a few simple words)
NOT NOW:
PROOF: (what must be shown before it counts as done)
```

6. **Show what you added** and why, in a small table, so the user learns the words.
7. Wait for a yes. Then continue with the skill that fits: `start-project`, `plan-feature`, `build-feature` or `fix-bug`.

Do not inflate a small request. "Make the button blue" needs no interview.
