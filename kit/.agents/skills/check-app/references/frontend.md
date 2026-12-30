# Frontend and UI

## Decide first
- The one main action of each screen, and how a person gets there and back.
- The states of each screen: loading, empty, some data, very much data, error, no permission, offline.
- Where each piece of state lives: server data, address bar (filters, page, tab), form, or only this component. Keep one source of truth.
- How the screen is reused: shared layout, colours, spacing, buttons, fields.

## Build
- Start with real text and the phone layout, then make it wider.
- Use real buttons, links, labels and headings in the right order. This gives keyboard and screen reader support almost for free.
- Forms: visible label, correct input type and autofill, error next to the field in plain words, keep what was typed after an error, block a second send while the first is running.
- Checks in the browser are help for the user. The server must check again.
- After an action, show what happened. For deletion, offer undo or ask, and name the thing being deleted.
- Cancel or ignore old requests when the user has already moved on.
- Never put secret keys in frontend code. Everything sent to the browser is public, also build-time variables.

## Usual bugs
- A fixed or sticky part covers content. Sideways scrolling on a phone. `100vh` problems with the phone's address bar or keyboard.
- Fast typing in a search shows an old answer, because replies arrive in another order.
- A blank screen after one failed request, or a loading sign that never ends.
- Refresh or back loses the place, or a shared link does not open the same view.
- Direct links give 404 on the host because the single page app fallback is missing.
- List items keep the wrong state because the key is the index.
- Effects that run in a loop, use an old value, or leave timers and listeners behind.
- Dates one day wrong because of time zones. Money shown with 13 decimals.
- User text inserted as HTML.
- Sign-out leaves private data on the screen or in the browser storage.

## Check
- 360, 768, 1024 and 1440 px, 200% zoom, long names, 0 and 500 items.
- Keyboard only: reach everything, see the focus, leave a dialog with Escape, focus returns.
- Contrast at least 4.5:1 for normal text. Targets at least 24 x 24 CSS px (WCAG 2.2 AA), and about 44 px is more comfortable on a phone.
- Slow network, offline, server error, signed out in another tab.
- Console without errors, no failed requests, reduced motion, dark mode if it exists.
