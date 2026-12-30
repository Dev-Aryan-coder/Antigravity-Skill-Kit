# 4. Clean code, git and teamwork

Code is read much more often than it is written, by other people, by an AI, and by you in six months. Clean code is code whose purpose, limits and failures are easy to see, so that the next change is safe. This chapter covers names, functions, errors, refactoring, reviews, git, versions, dependencies and licences, for any language and any size.

## What "clean" really means

Clean does not mean short, clever or full of patterns. Ask three questions:

1. Can a new person say what it does after one reading?
2. Can the most likely change be made in one place?
3. If it breaks, will we notice and find the place?

Say in every project: **"Follow the existing style first. Where there is none, prefer simple and direct code over general code."**

## Names

| Term | In simple words | Say this in your prompt |
|---|---|---|
| Intention-revealing name | The name says why it exists | "Rename vague names such as data, info, temp, manager and handle. Use the words of the business." |
| One word, one meaning | Same thing, same name everywhere | "Choose one of customer, client and user for each meaning, and use it in code, database and screens." |
| Unit in the name | The number tells what it measures | "Put units into names or types: timeoutSeconds, priceInCents, weightKg." |
| Boolean name | Reads like yes or no | "Name booleans as positive statements: isPaid, canEdit. Avoid isNotDisabled." |
| Function name | Verb and object | "Name functions by their effect: createInvoice. If a function also sends an email, the name or the design must show it." |
| Magic number | A number without explanation | "Replace unexplained numbers with named constants and note where the value comes from." |

A good name can be long when its scope is large. In a loop of three lines `i` is fine.

## Functions and structure

| Term | In simple words | Say this in your prompt |
|---|---|---|
| Single purpose | One reason to exist | "If you need 'and' to describe this function, show how to split it." |
| Guard clause | Refuse bad cases first | "Handle invalid cases at the top and return early, so the main path is not nested." |
| Pure function | Same input, same output, no side effect | "Put the calculation into a pure function. Keep reading, saving and time outside." |
| Side effect | It changes something outside | "List every side effect of this function. Make them visible to the caller." |
| Cohesion | Things that belong together are together | "Group by business topic. Move code that always changes together into one place." |
| Coupling | How much parts depend on each other | "Show who depends on this module and why. Remove dependencies on internal details." |
| Encapsulation | Protect data with rules | "Do not let others set the status directly. Offer actions that check the rule." |
| Composition | Build from small parts | "Prefer combining small parts to a deep inheritance tree." |
| Immutability | Create a new value instead of changing | "Treat inputs as read-only. Return a new value." |
| Dead code | Nobody uses it | "Prove with a search and the tests that it is unused, then remove it. Git remembers it." |

### Three famous short rules, used carefully

| Rule | Meaning | Wrong use |
|---|---|---|
| DRY | One piece of knowledge has one place | Joining code that only looks similar today |
| KISS | Choose the simple way | Ignoring real cases to keep it short |
| YAGNI | Do not build for a guess | Forgetting things that are truly hard to add later |

A practical rule: copy once if you are unsure, and join at the third use, when you can see what is really the same. **Rules** such as tax or permission are the exception: never copy them.

## SOLID in simple words

| Letter | Idea | Check question | Danger if exaggerated |
|---|---|---|---|
| S | One reason to change | Which different people ask for changes here? | Hundreds of tiny files |
| O | Add new kinds without editing old code | Do we edit five places for each new type? | Plugin systems for two cases |
| L | A subtype keeps the promises of its parent | Can it replace the parent without surprises? | |
| I | Small interfaces | Is someone forced to implement what they do not need? | One interface for each method |
| D | Rules do not depend on technical details | Can we test the rule without a database? | An interface for everything |

**Say:** "Check this code against SOLID, but only report places where it causes a real problem today or in the planned changes. Show the simplest repair."

## Types and data

| Term | In simple words | Say this in your prompt |
|---|---|---|
| Static types | Mistakes found before running | "Turn on strict type checks for new code. Do not silence errors without a written reason." |
| Validation at the border | Check data where it enters | "Check and convert all outside data once at the entrance. Inside, use only trusted types." |
| Impossible states | Bad combinations cannot be written | "Model this as one state with its own data, not as four booleans that can contradict each other." |
| Null handling | A missing value is a decision | "Say what missing means here: unknown, none or not loaded. Handle each one." |
| Domain type | A type for a business value | "Create types for Money, Email and OrderId, so they cannot be mixed up." |
| Serialization | Turning data into text or bytes | "Version the stored format and test reading a file made by the previous version." |

```text
 Weak:   loading=true, error="x", data=[...]      what is true now?
 Strong: state is exactly one of
           loading | failed(reason) | loaded(data)
```

## Errors

There are three kinds, and each needs a different treatment.

| Kind | Example | Treatment |
|---|---|---|
| Expected | Card refused, name taken | Normal result, clear message, no alarm |
| Temporary | Timeout, service busy | Limited repeat if safe, then inform |
| Bug | Impossible state | Stop this action, log everything useful, repair the code |

| Term | In simple words | Say this in your prompt |
|---|---|---|
| Fail fast | Stop at the first sign of a wrong state | "Check required settings at start and stop with the name of the missing one." |
| Fail safe | When in doubt, choose the harmless side | "If the permission check fails technically, refuse access." |
| Error context | What was tried, with which IDs | "Add the action and IDs to the error, keep the original cause, and never include secrets." |
| Error boundary | One place that catches the rest | "Catch unexpected errors in one central place. Show a kind message with a reference number." |
| Swallowed error | Caught and forgotten | "Find every empty catch and every ignored result. For each say what the user would see." |
| Cleanup | Release files, locks, connections | "Use the language's automatic cleanup, so it also runs after an error." |
| Compensation | Undo what was already done | "If step 3 fails, show how steps 1 and 2 are undone or marked for repair." |

**Typical failure:** an import program caught every error with "continue". It reported success each night. After four months somebody noticed that 8% of the customers were missing. **Fix:** count read, saved and refused rows, write refused rows to a file with the reason, and end with an error when more than a small share fails. **Lesson:** "no error" and "success" are different statements.

## Comments and documentation

- Explain **why**: a strange rule, a limit of another system, a decision against the obvious way.
- Do not repeat what the code says. If a comment explains a confusing line, first try to make the line clear.
- Write public functions with purpose, parameters, errors and one example.
- Every `TODO` has a reason and a place in the task list. Otherwise remove it.

| Document | Must answer |
|---|---|
| README | What is it, how do I start, test and build it? |
| CONTRIBUTING | How do we work together here? |
| Changelog | What changed for the user? |
| ADR | Why was it decided like this? |
| API reference | How do I call it, and which errors are possible? |
| Runbook | It is broken. What do I do now? |

**Say:** "Follow the README in an empty folder on a clean machine. Report every step that was missing or wrong, then correct the README."

## Code smells and refactoring

Refactoring changes the structure and **not** the behaviour. A smell is a sign, not proof.

| Smell | What it often means | Repair |
|---|---|---|
| Long function | Several tasks mixed | Extract parts with good names |
| Many parameters | A missing concept | Group values that travel together |
| Flag parameter | Two functions in one | Split into two clear functions |
| Shotgun surgery | One change touches many files | Bring the rule to one place |
| Divergent change | One file changes for many reasons | Split by reason |
| Feature envy | It uses more of another object than its own | Move the function there |
| Primitive obsession | Text and numbers for everything | Add small domain types |
| Repeated switch | The same choice in many places | One table, map or strategy |
| Deep nesting | Special cases around the main path | Guard clauses |
| Global state | Hidden connection between parts | Pass the value explicitly |
| Speculative code | Built for a future that never came | Delete it |

### Safe refactoring method
1. Tests are green. If there are none, write some that describe today's behaviour.
2. One small step, such as rename, extract or move.
3. Run the tests. Commit.
4. Repeat. Never add a new function in the same commit.
5. Stop when the planned change has become easy. Perfect is not the goal.

**When not to refactor:** the code works, nobody needs to change it, and there are no tests. Also not right before a release.

### Performance, size and clean code
Write clear code first. If a measurement shows a slow place, optimise only that, keep a test, and leave a note with the numbers. A faster algorithm usually helps more than unusual syntax.

## Reviews

| Term | In simple words | Say this in your prompt |
|---|---|---|
| Self-review | Read your own change like a stranger | "Read the complete diff. List unrelated changes, debug output, missing cases and unclear names before you say done." |
| Small pull request | One idea, readable in a short time | "Split this change into parts that can be reviewed and joined one after another." |
| Review description | What, why, how tested, risk | "Write the description with purpose, main decision, proof, risk and where the reviewer should look first." |
| Blocking or optional | Must be fixed, or an idea | "Mark each comment as blocking, question or suggestion. Give the failing situation for blocking ones." |
| Automatic checks | Machines handle style | "Let the formatter and linter decide about style. Review only meaning, risk and design." |

Order for a reviewer: purpose, wrong results, security and data, tests, simplicity, names. Be kind to the person and exact about the code. "This fails when the list is empty" is better than "this is bad".

**With AI-written code**, check especially: functions that do not exist, invented settings, copied rules, tests that cannot fail, hidden errors, unneeded packages, and comments that promise more than the code does.

## Git

| Term | In simple words | Say this in your prompt |
|---|---|---|
| Commit | A saved step with a reason | "Make small commits. Each one builds and has a message that says why." |
| Branch | A separate line of work | "Create a branch for this task and keep it short-lived." |
| Merge | Joins two lines, keeps history | "Merge the main branch into mine, solve conflicts by understanding both changes, then run all tests." |
| Rebase | Rewrites my commits on a new base | "Rebase only commits that nobody else uses." |
| Revert | New commit that undoes an old one | "This is already shared, so revert it. Do not rewrite the history." |
| Tag | A fixed name for a version | "Tag exactly the commit that was released." |
| Bisect | Search the commit that broke it | "Use bisect with this test to find the first bad commit. Then explain the cause." |
| Stash | Put unfinished work aside | "Before switching, show my unsaved changes and put them aside with a clear name." |
| Ignore file | Files git must not store | "Write the ignore file before the first commit: secrets, build results, packages, local data." |
| Large file storage | Big binaries outside normal history | "Do not commit large media directly. Suggest a storage method and its cost." |

### Commit message

```text
Refuse overlapping bookings for one room

Two staff members could confirm the same hour because the check and
the save were separate. The rule is now enforced by the database.

Tested: two simultaneous requests, one succeeds and one gets a conflict.
```

Some teams use fixed prefixes such as `feat:` and `fix:`, so that change logs can be created automatically. Follow the project's existing form.

### Workflows

| Workflow | Choose it when | Avoid it when |
|---|---|---|
| Commit to main | Alone, small project, good tests | Others depend on a stable main |
| Short branches and pull requests | Most teams | Branches live for weeks |
| Trunk-based with flags | Many releases, strong automatic tests | Tests are weak |
| Release branches | Several supported versions | Only the newest version exists |
| Git-flow with many long branches | Slow, planned releases | Web products with frequent release |
| Fork and pull request | Open source, unknown contributors | A small internal team |

### Rescue

| Situation | Safe first step |
|---|---|
| Wrong last message, not shared | Amend the commit |
| Bad change already shared | Revert |
| Lost a commit | Look in the reflog before doing anything else |
| Conflict you do not understand | Abort the merge, read both changes, start again |
| Secret was committed | Replace the secret first. Then remove it from history with the team |

## Versions, releases and repositories

**Semantic versioning** is a promise to users of a library: *major* breaks something, *minor* adds, *patch* repairs. Apps for end users may use dates or simple numbers. Say: "Compare the public interface with the last release and tell me which number must change and why."

| Term | In simple words | Say this in your prompt |
|---|---|---|
| Breaking change | Old users must change something | "List breaking changes, who is affected, and an exact migration step for each." |
| Deprecation | Announced end | "Keep the old function, warn with the replacement and the planned removal, and measure who still uses it." |
| Changelog | Changes written for users | "Write the changelog from the user's view: added, changed, fixed, removed, security." |
| Release candidate | Could be the final version | "Freeze functions, test this exact build, and release the same file." |
| Reproducible build | Same source, same result | "Fix all tool versions, so a clean machine creates the same output." |

| Repository form | Choose it when | Avoid it when |
|---|---|---|
| One repository for one product | Default | |
| Monorepo | Parts change together, shared standards, good tooling | Nobody can maintain build tools and access rules |
| Many repositories | Separate owners, rhythms or access rights | Each feature needs changes in five of them |

In a monorepo build and test only what a change affects, set owners for folders, and forbid direct access to another package's internal files.

## Dependencies and licences

Before you add a package, ask: could a few clear lines do it? Is the name exactly right? Is it maintained? What does it bring with it? How do we remove it?

| Term | In simple words | Say this in your prompt |
|---|---|---|
| Lock file | Exact versions of everything | "Commit the lock file and install exactly from it in automatic builds." |
| Transitive dependency | A package of your package | "Show the complete tree for this package and who maintains the critical ones." |
| Typosquatting | A bad package with a similar name | "Check the exact package name, publisher, source repository and download history before installing." |
| Vendoring | Copying the source into your project | "Vendor it only with its licence, origin and update plan." |
| SBOM | List of all parts in your software | "Create a software bill of materials for this build." |
| Update policy | When and how we update | "Security updates quickly, small updates in a regular group, large ones one at a time with the migration notes." |

Licences decide what you may do. **This is orientation and not legal advice.**

| Type | Usual idea | Watch for |
|---|---|---|
| Permissive (such as MIT, BSD, Apache) | Use freely, keep the notice | Notices and patent terms |
| Weak copyleft (such as LGPL, MPL) | Share changes to that part | How it is connected or packaged |
| Strong copyleft (such as GPL) | Distributed combined work may need the same licence | Closed commercial products |
| Network copyleft (such as AGPL) | Conditions can also apply to network use | Online services |
| Source-available | You can read it, with limits | Competing or commercial use |
| No licence | No permission given | Do not assume that public means free |
| Creative Commons | For pictures, text, music | Attribution, non-commercial, no changes |

Also check fonts, icons, datasets and AI models. Say: "List every third-party part with licence, source and obligation. Mark questions for a lawyer."

## Large codebases

- **Owners:** each folder has a responsible team, and changes there need its view.
- **Rules that run:** import borders, format, types and security checks in the automatic build. A rule only in a document will be forgotten.
- **Big changes in small steps:** first make old and new possible together, then move callers in groups, then remove the old one.
- **Automatic rewriting (codemod):** "Write a script for this change, test it on ten different files, review samples, then run it in groups."
- **Generated code:** never edit it by hand. Keep the source, the generator version and the command.
- **Fast feedback:** if tests take an hour, people stop running them. Run quick and affected tests first, the full set before release.
- **Knowledge:** no important area known by only one person.

## Common mistakes

- Rewriting code because it looks unfamiliar.
- Formatting a whole file inside a bug fix, so that nobody sees the real change.
- One `utils` file that everything uses.
- Abstractions made after one example.
- A test for each private function, so that every cleanup breaks tests.
- Long branches and one very large merge.
- Commit messages such as "fix", "update" and "final2".
- Turning off a check instead of understanding it.
- Copying code without looking at its licence.

## Ready prompts

**Clean up safely**
```text
Make [file or folder] easier to change without changing behaviour.
First describe what it does today, including strange cases, and run the tests.
If important behaviour has no test, add one that passes on the current code.
List the smells that matter for [planned change], ordered by benefit.
Then work in small steps, test after each, and do not touch public names.
Stop when the planned change is easy. Show before and after for the main part.
```

**Strict review**
```text
Review this change: [branch or diff]. You did not write it.
Purpose: [purpose]. Report only problems with an exact input or situation that fails.
Check results, data loss, permissions, simultaneous use, error handling, callers, tests
that cannot fail, invented APIs and unnecessary packages.
Mark blocking, question or suggestion. If there is no serious problem, say so.
```

**Add a dependency?**
```text
I consider [package] for [need]. Do not install it. Check the official source:
exact name, maintenance, licence, size, its own dependencies, known problems, and
support for [language, platform]. Compare with writing it ourselves and with one alternative.
Recommend one and explain how we would remove it later.
```

**Prepare a release**
```text
Compare the current code with release [tag]. List user-visible changes, breaking
changes, data changes, new settings and new dependencies. Suggest the version number with a
reason.
Write the changelog in simple language and the migration steps. Do not tag or publish.
```
