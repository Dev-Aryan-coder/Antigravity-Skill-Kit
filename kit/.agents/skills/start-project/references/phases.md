# How to make phases

A phase is a small piece of the product that works by itself, not a type of work. "Backend", then "frontend", then "testing" is a bad split, because nothing works until the end and all mistakes appear together.

## How to find the phases
1. **Phase 0: proof.** Only if there is a risky assumption. A tiny test that answers yes or no.
2. **Phase 1: thin line.** The smallest version of the main journey that goes through every layer: screen, logic, storage, and running somewhere. It may be ugly. It proves that the parts fit together. It contains **every verb of the idea** in its simplest form. "Teachers record fees and parents get reminders" means that Phase 1 records one fee and produces one reminder, perhaps only as text to copy. Leave out roles, import, filters, history and design until later.
3. **Next phases: one ability each**, such as "a teacher can record a payment". Each contains its own screen, logic, data, permissions, errors and tests.
4. **Order them** by: what others depend on, then risk, then value to the user. Put anything that is expensive to change later (data design, sign-in, permissions, languages) early.
5. **Waiting time** (approvals, accounts, content from others) starts early, beside the other work.
6. **Hardening phase:** damaged data, many users, slow network, security, access for everyone. Each earlier phase already handles its own errors. This phase looks at the whole.
7. **Release phase:** live address, backups, monitoring, user help, and going back to the old version.

## The right size
- It ends with something the user can open and try.
- It has 3 to 8 tasks and one goal that fits in one sentence without "and".
- Its result can be checked in a few minutes.
- Too big: split by user ability. Too small: join it with the next one.

There is no correct number of phases. A script may need 1, a normal app 5 to 9, a large product more. Plan the next two in detail and the later ones in a few lines, because you will learn on the way.

## Gates
- **Start gate:** the phase before is proven, its open problems are written down, and what this phase needs is available.
- **Done gate:** every "done when" line was checked by running it, all older tests still pass, and the notes are updated. No phase starts before the last gate has passed.

## When things change
- New idea in the middle: give it an R number, decide now or later, and put it in a phase. Do not add it silently.
- A phase shows that the plan was wrong: change the plan first and write why.
- Skipping a phase is fine. Write what will be missing because of it.

## Template for docs/PLAN.md

```markdown
# Plan: <name>

## Goal
<Who can do what when this is finished.>

## Main journey
1. ...

## Requirements
| ID | What must be true | Phase | Status |
|---|---|---|---|
| R1 | ... | 1 | open |
| N1 | ... never ... | 2 | open |

## Not in this version
- ... (reason)

## Design
<Parts and diagram, data, endpoints or messages, roles and permissions.>

## Decisions
| Decision | Why | Rejected |
|---|---|---|

## Assumptions and risks
| Assumption or risk | How we find out, or what we do |
|---|---|

## Phases

### Phase 1: <one sentence goal>
- Covers: R1, R3, N1
- Needs first: ...
- Tasks:
  - [ ] ...
- Must handle: <errors, empty states, permissions, limits>
- Done when:
  - [ ] <something a person or a test can check>
- Not in this phase: ...
- Result: <filled in at the end: what was checked, numbers, surprises>
```
