# 11. DevOps and delivery

DevOps means that building software and running it are one job, not two teams that blame each other. Delivery is the path from a change on your computer to a user who benefits from it. A good path is boring: small changes, automatic checks, the same steps every time, and a fast way back. This chapter explains how to build that path for one developer or for hundreds.

## The path of a change

```
 Idea -> branch -> review -> merge -> build once -> test place -> live
           |          |                   |             |          |
        fast checks  human look       one artifact   real checks  small share
                                                                  then all
           <------------------ feedback and way back -------------------->
```

The aim is to find each mistake as early as possible. A type error should be found in seconds in the editor, not by a customer.

## Environments

| Term | In simple words | Say this in your prompt |
|---|---|---|
| Local | Your computer | "Make one command start everything locally with invented data and no paid services." |
| Preview | A temporary copy for one change | "Create a preview for each pull request, protect it, and delete it when the request closes." |
| Staging | A copy like live, for the last check | "Keep staging like live in versions, settings and structure. List every difference." |
| Production (live) | What real users use | "Only the pipeline may change live. People get read access, and changes by hand are recorded." |
| Parity | Test places are like live | "Use the same database engine and version locally, in tests and live." |
| Seed data | Ready invented data | "Create repeatable seed data with normal, empty, huge and strange examples. Never copy real users." |
| Config drift | Places slowly become different | "Compare settings by name between environments and report missing ones. Never print values." |

| Team size | Enough environments |
|---|---|
| One person | Local and live, with previews if the host offers them |
| Small team | Local, preview, live, and staging when releases are risky |
| Large or regulated | Local, preview, integration, staging, live, with written approvals |

More environments mean more upkeep. A staging system that nobody trusts is worse than none.

## Version control habits

| Term | In simple words | Say this in your prompt |
|---|---|---|
| Trunk-based development | Everyone merges small changes often | "Work in branches that live at most a day or two. Hide unfinished work behind a flag." |
| Pull request | A change offered for review | "Keep each pull request to one purpose. Explain what, why, how checked and how to undo." |
| Commit message | The note on a change | "Write the reason for the change, not only what changed." |
| Protected branch | Nobody pushes directly | "Protect the main branch: passing checks and one review are required, and force push is blocked." |
| Code owners | People who must review certain parts | "Require the owner's review for payments, sign-in, infrastructure and migrations." |
| Monorepo | Many projects in one repository | "In the monorepo, build and test only what a change affects, and run everything nightly." |
| Merge queue | Tests changes together before merging | "Use a merge queue if two correct changes often break each other." |

| Release style | Choose when | Avoid when |
|---|---|---|
| Trunk-based | Web services, many releases | No automatic tests yet |
| Short release branches | Apps in stores, installed software | You can release every day |
| Long-lived branches | Several supported versions | It is only a habit |

## Continuous integration

CI means that every change is built and checked automatically. A good order is cheap checks first:

1. Format, lint, types (seconds).
2. Secret scan and package check.
3. Unit tests.
4. Build the real artifact.
5. Integration tests with a real database.
6. A few end-to-end tests of the main journeys.
7. Slow checks (load, full browser list, deep security scan) at night or before release.

| Term | In simple words | Say this in your prompt |
|---|---|---|
| Pipeline | The automatic list of steps | "Write the pipeline so each step can also run locally with one command." |
| Fast feedback | Know quickly if it is broken | "Aim for the main result within 10 minutes. Run independent steps in parallel." |
| Cache | Reuse downloaded parts | "Cache packages by the lock file's hash. A wrong cache must never change the result." |
| Flaky test | Fails only sometimes | "Find the cause of flaky tests. Quarantine one only with an owner and a date." |
| Gate | A check that must pass | "Fail the build on real problems only. Show others as information, so people keep reading them." |
| Runner | The machine that runs the pipeline | "Untrusted pull requests must not get secrets or run on our private runners." |

**Typical failure: tests that everybody ignores.** One test failed at random in one run of five, so the team learned to press "run again". A real payment bug also failed at random, and it was released. *Fix:* a red build always means something. Repair or remove flaky tests in the same week.

## Build once, use everywhere

Build the artifact one time, test that exact artifact, and move the same one to live. If you build again for live, you release something nobody tested.

| Term | In simple words | Say this in your prompt |
|---|---|---|
| Artifact | The finished package | "Build once from a clean checkout, name it by commit, and promote the same artifact." |
| Reproducible build | Same source gives same result | "Pin the compiler, packages and base image so that a build can be repeated later." |
| Runtime config | Settings given at start | "Keep environment settings outside the artifact. Name any setting that is fixed at build time." |
| Semantic versioning | Version numbers with a meaning | "Use major for breaking, minor for new, patch for fixes, and write the change list for users." |
| Release notes | What changed for the user | "Write release notes from merged changes in simple words, with required actions first." |

Frontend note: many web builds place settings inside the JavaScript. Then either load settings at start from a small file, or accept one build for each environment and test each one.

## Release strategies

| Strategy | How it works | Choose when | Avoid when |
|---|---|---|---|
| Recreate | Stop old, start new | A short stop is fine, one copy only | Users all day |
| Rolling | Replace copies one after another | Normal web service | Old and new cannot run together |
| Blue-green | Full second system, then switch | Fast way back is vital | Double cost, or shared data changes |
| Canary | A small share of users first | Many users, good metrics | Too few users to see a difference |
| Feature flag | Code is live but switched off | Release and launch are separate | Flags are never removed |
| Shadow | Copy real traffic, ignore answers | Replacing a critical system | Actions would happen twice |
| Ring / staged rollout | Own team, testers, 5%, all | Phone apps, desktop, devices | A security repair needed at once |

| Term | In simple words | Say this in your prompt |
|---|---|---|
| Progressive delivery | More users step by step | "Release to 1%, 10%, 50%, then 100%. Stop automatically if errors or delay pass [limit]." |
| Kill switch | Turn a function off quickly | "Give every risky function a switch that works without a new release, and test the switch." |
| Flag debt | Old forgotten switches | "Give each flag an owner and an end date. List expired flags in every review." |
| Bake time | Waiting to see problems | "Wait [time] between steps, including one busy period, before going to everyone." |
| Compatibility window | Old and new run together | "Make this release work beside the previous one, in both directions." |

**Typical failure: the canary that saw nothing.** 1% of traffic was 20 requests an hour. The error appeared once, and the automatic check called it normal. *Fix:* choose the share by the number of requests needed, compare the canary with an equal new copy of the old version, and include business numbers such as completed orders.

## Database changes in delivery

During a rolling release, old and new code use the same database at the same time. So each step must work with both.

**Method: expand, migrate, contract** (example: split `name` into two columns)
1. **Expand:** add new empty columns. Old code does not notice.
2. **Write both:** new code writes old and new columns.
3. **Fill:** copy old rows in small groups, pausing when the database is busy.
4. **Compare:** count and check differences until there are none.
5. **Read new:** switch reading, behind a flag.
6. **Stop writing old:** wait until no old code can return.
7. **Contract:** remove the old column in a later release, after a backup.

| Term | In simple words | Say this in your prompt |
|---|---|---|
| Online migration | Change without blocking users | "Tell me which locks this migration takes, on how many rows, and how long on a copy." |
| Lock timeout | Give up instead of blocking | "Set a short lock timeout and retry later, so a waiting migration cannot block all users." |
| Backfill | Filling new fields for old rows | "Make the backfill restartable, in small groups, with progress and a stop switch." |
| Forward fix | Repair by going forward | "For data changes, prepare a forward fix, because old code may not understand new data." |

**Typical failure: a tiny change stopped everything.** Adding a column needed a very short lock. One long report was reading the table, so the change waited, and all later requests waited behind it. *Fix:* lock timeout, find long queries first, and choose a quiet hour.

## Infrastructure delivery and GitOps

| Term | In simple words | Say this in your prompt |
|---|---|---|
| GitOps | Git describes what must run, and a program makes it true | "Let the cluster pull its state from git. A change is a reviewed pull request." |
| Reconciliation | Compare and repair again and again | "Alert when reality differs from git, and say who changed it." |
| Pull instead of push | The target fetches the change | "Prefer pull, so the pipeline does not need administrator access to live." |
| Secrets in GitOps | Only references are in git | "Commit references to the secret manager, never the values, even encoded ones." |

Base64 is not encryption. Anybody can read it.

## A safe supply chain

Your software contains much code from others: packages, base images, pipeline plugins, AI-written parts. Each one can be a way in.

| Term | In simple words | Say this in your prompt |
|---|---|---|
| Lock file | Exact versions with hashes | "Install only from the lock file in the pipeline, and fail if it does not match." |
| Dependency review | Look before adding | "Before adding a package, check exact name, owner, activity, licence, install scripts and size." |
| Typosquatting | A bad package with a similar name | "Confirm that each new package is the one linked from the official project page." |
| SBOM | The list of ingredients | "Create an SBOM for each release, and store it with the artifact." |
| Signing and provenance | Proof of who built it and from what | "Sign artifacts in the pipeline, and check signature and origin before running them live." |
| Pinned actions | Fixed pipeline plugins | "Pin third-party pipeline actions to a full commit hash and give each job the least rights." |
| Short-lived credentials | Access that ends by itself | "Use OIDC between pipeline and cloud instead of stored keys, limited to this repository and branch." |
| Update policy | Regular, tested updates | "Group small updates weekly. Wait a few days for new versions, except urgent security repairs." |

For deeper levels, read the official SLSA and OpenSSF pages.

**Typical failure: the helpful pull request.** An outside change edited the pipeline file to print environment variables. The pipeline ran it with secrets. *Fix:* outside changes run without secrets, pipeline files need an owner's review, and every shown secret was replaced.

## Release checks and the way back

**Before**
- [ ] Same artifact as tested. Changes known and small.
- [ ] Database step works with old and new code.
- [ ] Way back written, with the point after which it no longer works.
- [ ] Someone is available to watch. Support knows about it.

**After, in the first minutes**
- [ ] Main journey works on the live address.
- [ ] Errors, delay, traffic and one business number compared with before.
- [ ] Logs have no new kind of error.

| Situation | Best reaction |
|---|---|
| New code is bad, data unchanged | Go back to the last artifact |
| One function is bad | Turn off its flag |
| New data format already written | Forward fix, or go back only to a version that reads both |
| Security hole in the old version | Do not go back. Switch the function off, then repair |
| Phone app already installed | Server switch, stop the rollout, new version |

Say: *"Practise the rollback in staging, measure the time, and write the exact commands into the runbook."*

## Platform engineering

When many teams solve the same delivery problems, a platform team builds a common path as a product.

| Term | In simple words | Say this in your prompt |
|---|---|---|
| Golden path | The easy, supported way | "Create a template with build, tests, logs, health check and deployment already working." |
| Self-service | Teams help themselves | "Let a team create a test database by a reviewed file, without waiting for a ticket." |
| Developer portal | One place to find services | "List each service with owner, docs, runbook, dependencies and health." |
| Guardrail | Safe limits instead of forbidding | "Make the safe choice the default. Explain in the error message how to fix a refused setup." |

Start a platform team only when several teams really share the problem. Ask the teams which waiting time hurts most, and remove that first.

## Measure delivery

| Measure | Question | Warning |
|---|---|---|
| Deployment frequency | How often do we release? | Splitting releases only for the number |
| Change lead time | How long from commit to live? | Waiting time is usually bigger than work |
| Change fail rate | How many releases need repair? | People hide failures if they are punished |
| Failed deployment recovery time | How fast are users helped? | Measure until users are fine |
| Deployment rework rate | How much is unplanned repair? | Needs honest labels |

These come from the DORA research. See the official DORA site for the current definitions. Use them to improve a team, never to compare people.

**Method: speed up a slow path**
1. Write down every step with work time and waiting time for the last 10 changes.
2. Find the longest wait. 3. Remove or automate only that one.
4. Measure 10 more changes. 5. Repeat.

## Common mistakes

- One giant release each quarter. Many changes together make the bad one hard to find.
- Building separately for test and live.
- A pipeline that only one person understands, or that runs only on the server.
- Secrets in pipeline logs, or in images.
- A rollback plan that was never tried, or that forgets the database.
- Friday evening release without anyone to watch.
- Tests are skipped "only this time" by a switch that stays on.
- All permissions for the pipeline because it was faster.
- Feature flags without tests for both states.
- Buying many tools before the simple path works.

## Ready prompts

```text
Create a CI pipeline for [project] on [GitHub Actions, GitLab or other].
Order: format and types, secret scan, unit tests, build, integration tests with a real
[database], main journey test. Under 10 minutes, parallel where independent.
Least permissions, pinned actions, no secrets for outside pull requests.
Every step must also run locally. Break one test on purpose and show that the pipeline stops.
```

```text
Plan the release of [change] for [number] users.
Tell me: can old and new versions run together, what happens to data, which strategy fits
and why, the steps with percentages, what we watch, the exact stop limits,
and how to go back at each step. Name the point of no return.
```

```text
I must change the database: [change]. The table has about [rows] and is used all day.
Plan it as expand, migrate, contract. For each step give the SQL, expected locks,
time measured on a copy, check, and way back. Do not run anything on live.
```

```text
Look at our delivery path from commit to live in [repository].
Show each step with its waiting time, risks and missing checks.
Suggest the 3 changes with the most benefit for the least work.
Also check supply-chain risks: packages, actions, images, tokens.
```
