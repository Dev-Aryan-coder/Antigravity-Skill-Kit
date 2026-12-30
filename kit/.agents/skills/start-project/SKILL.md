---
name: start-project
description: Turns any new idea into a complete plan for a real product, including the needs the user did not think of, a suitable tech stack, the design and numbered phases. Use when starting a new app, website, API, extension, script, bot, game or any project from an idea.
---

# Start a project

## First: how big is it?

| Size | Example | Plan |
|---|---|---|
| Tiny | A script, one page, one small tool | At most 40 lines: goal, needs, never, decisions, 1 or 2 phases. No notes file |
| Normal | An app with accounts and data | At most about 200 lines |
| Large | Several apps or teams | A main plan of about 200 lines, and one extra file for each big part |

The steps below are for thinking. Write down only the results. A long plan is not read, by people or by you. Before saving, count the lines and shorten: one line for each need, later phases in a few lines, nothing said twice.

The user may know the idea but not software. Finding what they did not mention is your job. Do not write application code in this skill.

## 1. Understand the idea
Write in simple words:
- **Who** uses it, and **what problem** it removes. How do they solve it today?
- **The main journey:** the 3 to 7 steps from opening it to getting the result.
- **Success:** what a user can do at the end that they could not do before.
- **Limits:** deadline, budget, devices, team skills, things the user already decided.

## 2. Find the hidden needs
Open `references/hidden-needs.md`. Go through every group and mark each line: needed now, later, or not needed with a reason. This is the step that prevents most surprises.

## 3. Ask only what matters
Collect the open questions. Decide the ordinary ones yourself with a sensible default. Ask the user at most 5, only when the answer changes what is built. Ask them together, in simple words, each with your recommended answer. If the user does not answer or says "you decide", use your recommendations and mark them as assumptions.

## 4. Write the requirements
Number them so that nothing gets lost:
- `R1, R2 ...` what it does. Each one can be checked: "A teacher can mark a fee as paid, and the student sees it after a refresh."
- `N1, N2 ...` what must never happen, and quality needs: "A student can never see another student's fees."
- **Not in this version:** what is left out on purpose.

## 5. Test the riskiest assumption
Which single thing, if false, ruins the plan? Usually an outside service, a platform limit, a device feature, the quality of AI answers, or the cost. Make a tiny throwaway test, or read the official docs, before planning on top of it. If it cannot be tested now, it becomes Phase 0.

## 6. Choose the stack and the design
Use `references/choose-stack.md`. For a large system use `design-architecture`, and for money, private data or permissions use `threat-model`. For the special needs of a business field, read `.agents/skills/field-guide/references/21-business-fields.md`. Then write:
- the parts and what each is responsible for, with a small diagram,
- the data: each thing that is stored, its fields, who owns it, and what happens when it is deleted,
- how the parts talk to each other: each endpoint, message or function, with its errors,
- who may do what: a table of roles and actions,
- decisions, each with its reason and what was rejected.

## 7. Split into phases
Follow `references/phases.md`. Every R and N number must belong to a phase.

## 8. Check the plan before showing it
- Is any R or N without a phase? Does any phase build something no requirement needs?
- Read the user's first message again. Every action in it must already work in Phase 1 in a simple form. If one appears only later, change the phases.
- Walk through the main journey step by step. Does every screen, endpoint and stored field it needs exist in the plan?
- Imagine that the project failed in three months. Name the 5 most likely reasons and what the plan does about each.

## 9. Save and show
Save to `docs/PLAN.md` with the template in `references/phases.md`. Start `docs/PROJECT-NOTES.md` with the `project-notes` skill (not for a tiny project). Show the user a short version: what will be built, what you added that they did not mention and why, what is left out, the phases, and the assumptions. Ask for a yes before Phase 1, then use `run-phase`.
