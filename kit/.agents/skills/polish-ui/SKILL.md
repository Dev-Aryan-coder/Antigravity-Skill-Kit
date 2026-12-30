---
name: polish-ui
description: Improves the look and usability of a page without changing its logic. Use when the user asks to redesign, polish, modernise, restyle or make a website or app look better.
---

# Polish a UI

1. Open every page and take a screenshot. List what is really wrong: weak order of importance, uneven spacing, poor contrast, crowded phone view, unclear text.
2. Decide the direction in a few lines: one main colour, neutral colours, one accent, a type scale, a spacing scale and a corner radius. Take them from the subject and the logo. Put them in CSS variables.
3. Avoid the generic AI look: purple gradients everywhere, a card for every sentence, emoji as icons, tiny capital labels above every heading, and glowing effects without a purpose.
4. Fix in this order: text and structure, spacing, type, colour, and motion last.
5. Give each page one clear main action. Write button text that says what happens.
6. Keep logic, API calls and state unchanged. Confirm with `git diff` that only UI files changed.
7. Check phone, tablet and desktop, light and dark, keyboard use, and reduced motion.
8. Compare before and after pictures. If a change does not make it clearer, remove it.
