---
name: review-changes
description: Reviews code changes for real bugs, security problems and missing tests, most serious first. Use when the user asks for a review, before a commit or pull request, or after a large change.
---

# Review changes

1. Get the change with `git status` and `git diff` (or the branch the user names). Read each changed file in full, not only the changed lines.
2. Understand what the change is meant to do.
3. Look for problems in this order:
   - **Wrong results:** conditions, off-by-one, missing `await`, wrong defaults, unhandled empty values.
   - **Broken callers:** who else uses what was changed?
   - **Security:** secrets in code, SQL or shell commands built from input, missing permission checks, unsafe HTML, open CORS.
   - **Usual bugs of the area:** see the matching guide in `.agents/skills/check-app/references/`.
   - **Lost data:** overwriting, deleting, two writers at once, no backup.
   - **Missing or weak tests:** would a test fail if the new code were wrong?
   - **Harder than needed:** repeated code, or a helper that already exists.
4. For every problem, describe the exact input or situation that goes wrong. If you cannot, leave it out or mark it as "not sure".
5. Report the most serious first, as `file:line`, what goes wrong, and the fix. If there are no real problems, say so. Do not fill the list with style opinions.

Do not change code during a review unless the user asks for fixes. For a second opinion, use the `kit-reviewer` agent, which starts without your assumptions.
