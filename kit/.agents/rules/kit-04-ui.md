---
trigger: glob
globs: "*.css, *.scss, *.html, *.jsx, *.tsx, *.vue, *.svelte"
description: "UI rules: look at the real screen, check several widths, keep it accessible and consistent."
---

# UI work

- Look at the rendered page, not only the code. Check about 360, 768, 1024 and 1440 px wide.
- Scroll the whole page. Sticky and fixed parts must not cover content at any width.
- Nothing may overflow sideways. Long words, empty lists and big numbers must still fit.
- Check light and dark mode when the project has both. Text needs clear contrast.
- Reuse the project's colours, spacing, fonts and components. Do not add a second style.
- Everything clickable works with the keyboard and has a visible focus and a clear label.
- Respect reduced-motion settings. Animation must never hide content.
- Handle the loading, empty and error states, not only the perfect one.
- When asked for visual changes only, do not touch logic, API calls or state.
