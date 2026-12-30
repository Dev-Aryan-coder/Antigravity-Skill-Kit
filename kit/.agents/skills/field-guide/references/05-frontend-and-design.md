# 5. Frontend and design

The frontend is the part people touch, so for them it **is** the product. Good frontend work joins three skills: clear content and design, solid engineering, and respect for all kinds of people, devices and connections. This chapter gives you the vocabulary for websites, web apps, dashboards and visual experiences, and most of it also helps with phone and desktop apps.

## Begin with the job of the screen

Answer five questions before choosing colours or components:

1. Who is here, and what happened just before?
2. What is the one thing they must be able to do?
3. What do they need to know to decide?
4. What could worry or stop them?
5. How do they know that it worked?

| Kind of screen | Main goal | Design direction |
|---|---|---|
| Landing page | Understand and trust quickly | One message, real proof, one main action |
| Daily work tool | Speed and few mistakes | Dense, calm, keyboard friendly, stable positions |
| Dashboard | Notice what needs attention | Few numbers with comparison, then details |
| Form | Finish without help | One column, clear labels, saved progress |
| Shop | Compare and decide | Honest pictures, price, delivery, return |
| Reading | Concentrate | Good type, narrow lines, few distractions |
| Kiosk or public display | Works for a stranger | Large targets, few steps, automatic reset |
| Creative tool | Direct control | Large canvas, undo, visible state |

## The foundation: HTML, CSS and JavaScript

| Term | In simple words | Say this in your prompt |
|---|---|---|
| Semantic HTML | Elements that carry meaning | "Use real headings, lists, buttons, links, labels and landmarks. Do not build a button from a div." |
| Progressive enhancement | Works simply first, better later | "The page shows its content and the form can be sent before JavaScript has loaded, where that is possible." |
| Cascade and specificity | Which CSS rule wins | "Keep selectors simple. Use layers or scoped styles, and do not use !important to win a fight." |
| Flexbox | Layout in one direction | "Use flexbox for a row or column of items that share space." |
| Grid | Layout in two directions | "Use grid for the page structure, and let columns change with the available width." |
| Container query | Adapts to its place, not the screen | "Make this card respond to its container, because it appears in a sidebar and on a full page." |
| Fluid size | Grows smoothly between limits | "Use a minimum, a flexible value and a maximum for type and spacing." |
| Event loop | The page does one thing at a time | "Split or move long work, so typing and scrolling stay smooth." |
| Debounce and throttle | Wait for a pause, or limit the rate | "Debounce the search input, cancel the older request, and ignore late answers." |

## Where and when the page is made

| Mode | How it works | Choose it when | Avoid it when |
|---|---|---|---|
| Static (SSG) | Built once before visits | Content is the same for all and changes rarely | Personal or live data |
| Incremental static | Static, renewed at times | Many pages that change sometimes | Every second counts |
| Server (SSR) | Made for each request | Personal content, search engines, fast first view | A private tool behind login |
| Client (CSR, SPA) | Made in the browser | App-like tools with long sessions | Mostly text pages |
| Islands | Static page with some live parts | Content sites with a few widgets | Everything is interactive |
| Streaming | Parts arrive one after another | One slow part on the page | All parts are fast |
| Server components | Some components run only on the server | The framework supports it and data is near | The team does not know the border |

| Term | In simple words | Say this in your prompt |
|---|---|---|
| Hydration | Static page becomes interactive | "Avoid differences between server and browser output, such as time, random values and window size." |
| Code splitting | Load only what this page needs | "Load the editor only when it is opened. Show the size of each part before and after." |
| Prefetch | Load the likely next page early | "Prefetch only likely links, and respect data-saving settings." |
| Routing | Address decides the view | "Every important view has its own address. Refresh, back and shared links must work." |
| Micro frontends | Several teams build one interface | "Use this only if teams must release separately. Define shared design, versions and error isolation first." |

## State: where the truth lives

| Kind of state | Example | Best place |
|---|---|---|
| Server state | Orders, profile | A data-fetching layer with cache |
| Address state | Filter, page, selected tab | The URL |
| Form state | Unsaved text | The form, saved as a draft if long |
| Local interface state | Menu is open | The component |
| Shared client state | Cart, theme | A small store |
| Long-lived device state | Offline work | Browser or device database |

| Term | In simple words | Say this in your prompt |
|---|---|---|
| Single source of truth | One owner for each fact | "Do not copy server data into a second store. Calculate derived values." |
| Derived state | Calculated from other state | "Remove this stored total and calculate it from the items." |
| Optimistic update | Show success before the server answers | "Update at once, undo on failure and explain it. Do not use this for payments." |
| Stale data | Shown data may be old | "Show when it was updated, refresh after changes, and keep the old data visible meanwhile." |
| State machine | Only allowed stages | "Model the checkout as states and events, so impossible screens cannot appear." |
| Race condition | Answers arrive in the wrong order | "Only the newest request may change the screen. Add a test with a slow first answer." |

## Components and design systems

A **design system** is a shared language: principles, tokens, components, patterns and rules of use. A folder of buttons alone is not enough.

| Term | In simple words | Say this in your prompt |
|---|---|---|
| Design token | A named design value | "Create tokens by role, such as surface, text-muted and danger. Components use roles, never raw colours." |
| Variant | Allowed versions of a component | "Offer primary, secondary and danger. No free colour setting." |
| Slot or composition | Place your own content inside | "Let the dialog accept content instead of adding a new option for each case." |
| Headless component | Behaviour without a look | "Use a tested headless library for menus, dialogs and comboboxes, and style it with our tokens." |
| Controlled component | The parent owns the value | "Make the value controlled, and document who decides." |
| Component catalogue | All parts shown separately | "Show each component with its states, rules and a wrong use example." |

```text
 raw value        role token             component token
 blue-600   ->    action-background ->   button-primary-background
 gray-900   ->    text-default      ->   card-title
 (never used      (changes for           (only when a component
  directly)        dark or brand)         really needs its own)
```

**For large products:** version the system, publish changes with migration notes, name an owner, measure which screens still use old parts, and support several brands through tokens, not through copied components.

## Visual design

### Hierarchy and layout

| Term | In simple words | Say this in your prompt |
|---|---|---|
| Visual hierarchy | The important thing is seen first | "In a blurred screenshot, the title and main action must still stand out." |
| Proximity | Related things are near | "Use small gaps inside a group and clearly larger gaps between groups. Remove boxes that are no longer needed." |
| Alignment | Shared lines give order | "Align text to a few shared edges. Explain every exception." |
| Whitespace | Empty space with a purpose | "Give space to the main point, not the same space everywhere." |
| Grid | Invisible columns | "Define columns, margins and maximum width for phone, tablet and desktop." |
| Density | How much is shown at once | "Expert users compare 30 rows. Use a compact table with clear lines, not cards." |
| Progressive disclosure | Details when needed | "Show the common options. Put rare ones behind a clear label, and show if one is active." |
| Scanning | People do not read everything | "Put the main word first in headings, links and table columns." |

### Typography
- One or two families are enough. Choose them for the subject, the languages needed and the loading size.
- Use few sizes with clear steps. If two sizes look almost equal, join them.
- Long text: comfortable size, line height around one and a half, and about 45 to 75 characters in a line.
- Large headings need tighter lines. Small text needs more space.
- Numbers in tables: aligned right, with digits of equal width.
- Test real words in every language, with bold and special characters.

**Say:** "Set a type scale with roles: page title, section title, body, label, caption. Load only needed font files, show a fallback of similar width, and avoid layout jumps."

### Colour

| Term | In simple words | Say this in your prompt |
|---|---|---|
| Neutral scale | Greys for most of the interface | "Build neutrals with a slight tint from the brand, from background to strongest text." |
| Accent | Colour that asks for attention | "Use the accent only for the main action, selection and links." |
| Semantic colour | Success, warning, danger, information | "Never show meaning by colour alone. Add an icon or a word." |
| Contrast | Difference between text and background | "Check contrast for text, icons, borders of fields, focus and disabled states, in both themes." |
| Dark mode | A separate palette, not inverted | "Design dark surfaces by layers, reduce strong colours, and check pictures and shadows." |

### Pictures, icons and charts
- Use pictures that show the real product or subject. Describe content pictures for screen readers, and leave decoration silent.
- Take icons from one family, with words when the meaning is not obvious.
- Choose a chart by the question: change over time is a line, comparison is a bar, one exact value is a number. Label directly, show units and period, and offer the data as a table.

### Motion

| Term | In simple words | Say this in your prompt |
|---|---|---|
| Purposeful motion | Shows cause, place or change | "For every animation write what it explains. Remove the ones without an answer." |
| Easing | Speed changes naturally | "Things enter quickly and slow down. Keep interface motion short." |
| Micro-interaction | Small reaction to an action | "Show pressed, working, done and failed for this button." |
| Reduced motion | Some people become ill from movement | "With reduced motion, replace movement by a simple fade or nothing, and keep all content visible." |
| Compositor-friendly | Animates cheaply | "Animate transform and opacity, not size and position in the layout." |
| Skeleton | Grey form while loading | "Use a skeleton with the final size only if loading is noticeable. Do not let it flash." |

## Avoiding the generic AI look

Generated designs often look the same because the prompt describes no subject. Typical signs: purple to blue gradient, glowing glass cards, three equal feature boxes, a small capital label above each title, emoji as icons, every corner very round, words such as "seamless" and "unleash", invented customer numbers.

1. **Take the design from the subject.** Materials, tools, places, documents and words of that world.
2. **Write the feeling in three words and one opposite:** "precise, warm, quiet, and not playful".
3. **Choose one memorable idea,** such as a special layout, type, or real data shown in a clever way. Keep the rest calm.
4. **Use real content.** Long names, real prices, bad photos.
5. **Vary by importance,** not by decoration.
6. **Remove one thing** from each screen at the end.

**Say:** "Before designing, describe three different directions with subject reason, type, colour, layout and one memorable element. Avoid the usual gradient, glass and three-card pattern. Recommend one."

## Forms and interface text

| Term | In simple words | Say this in your prompt |
|---|---|---|
| Label | Always visible name of a field | "Put labels above fields. Placeholder text is only an example." |
| Inline validation | Help beside the field | "Check after leaving a field, not at the first letter. Clear the error as soon as it is fixed." |
| Error summary | All problems at one place | "After sending, move focus to a summary that links to each wrong field." |
| Forgiving input | Accept human forms | "Accept spaces in phone and card numbers, and clean them ourselves." |
| Autofill | The browser helps | "Set the correct autocomplete, input type and keyboard for each field." |
| Wizard | Several steps | "Use steps only if they reduce thinking. Show progress, allow back, keep answers." |
| Destructive action | Hard to undo | "Prefer undo. Otherwise ask, name the object and use a verb such as 'Delete project'." |
| Microcopy | Small texts that guide | "Write buttons as actions. Say what happens next and avoid blame." |
| Empty state | Nothing here yet | "Explain what will appear, why it is useful, and give the first action." |

| Bad text | Better text |
|---|---|
| "An error occurred" | "We could not save your changes. They are still here. Try again." |
| "Invalid input" | "Enter a date after today." |
| "Submit" | "Send application" |
| "Are you sure?" | "Delete the project 'Garden' and its 14 files? You cannot undo this." |
| "No data" | "No orders this week. Orders appear here as soon as customers pay." |

## Accessibility

It means that people with different sight, hearing, movement, attention and situations can use it. It also helps people with a broken arm, bright sun or a slow phone. Many countries have laws, so ask an expert which ones apply.

| Term | In simple words | Say this in your prompt |
|---|---|---|
| Keyboard access | Everything works without a mouse | "Do the whole journey with Tab, Shift+Tab, Enter, Space, arrows and Escape. Report every trap." |
| Focus management | Where the keyboard is now | "Move focus into the dialog, keep it there, and return it to the button after closing." |
| Accessible name | What a screen reader says | "List the spoken name, role and state of each control on this screen." |
| ARIA | Extra information for assistive tools | "Use native elements first. Add ARIA only for a known pattern, and test it." |
| Live region | Announces a change | "Announce saved, failed and the number of results without moving focus." |
| Skip link | Jump over repeated parts | "Add a visible-on-focus link to the main content." |
| Reflow | Works with strong zoom | "At high zoom nothing is cut and no text needs sideways scrolling." |
| Captions and transcript | Text for sound | "Plan captions, transcript and controls for each video. Nothing starts with sound." |

Automatic tools find only a part of the problems. Combine three checks: automatic scan, keyboard journey, and a screen reader on the main journey. For important products, test with disabled users.

## Languages and regions

| Term | In simple words | Say this in your prompt |
|---|---|---|
| i18n | Prepared for many languages | "Keep all visible text in language files, with context notes for translators." |
| l10n | Adapted to one region | "Format dates, numbers, money and names with the platform's locale functions." |
| Plural rules | Languages count differently | "Use the message library's plural rules. Do not join text parts." |
| RTL | Right-to-left scripts | "Use start and end instead of left and right, and test one complete right-to-left page." |
| Text expansion | Translations are longer | "Test with text that is about 40% longer, and with a language without spaces." |
| Fallback | A translation is missing | "Show the default language and record the missing key." |

Do not use flags for languages. Keep language, region and currency as separate choices when users need that.

## Fast and robust

| Term | In simple words | Say this in your prompt |
|---|---|---|
| Critical path | What the first view needs | "List everything that blocks the first view and remove or delay what is not needed." |
| Layout shift | The page jumps while loading | "Reserve space for pictures, ads, banners and fonts." |
| Performance budget | A fixed limit | "Set a budget for script, pictures and requests on this page, and fail the build when it is exceeded." |
| Virtual list | Draw only visible rows | "Use it only after measuring. Keep keyboard, search and screen reader behaviour." |
| Third-party script | Code from others | "List each one with owner, purpose, cost and privacy effect. Load it after consent and need." |
| Error boundary | One broken part, not a blank page | "Isolate widgets. Show a retry and report the error." |
| Field data | Measurements from real users | "Compare laboratory results with real users by device and country." |

### Installable and offline apps

| Term | In simple words | Say this in your prompt |
|---|---|---|
| PWA | A website that can be installed | "Check on each target platform which functions are supported today, using official docs." |
| Service worker | A helper between page and network | "Describe what is stored, for how long, how it is updated, and how to remove a bad version." |
| Cache strategy | Network first or cache first | "Choose a strategy for each kind of file. Never store private answers in a shared cache." |

**Typical failure:** a shop released a service worker that stored the main page forever. After a price error, some customers saw the old prices for weeks, and new releases did not reach them. **Fix:** network first for pages, versioned files, a short life for data, and a tested "remove and reload" version. **Lesson:** plan how to undo a cache before you add it.

## Canvas, 3D and special interfaces

| Choice | Good for | Weak for |
|---|---|---|
| HTML and CSS | Text, forms, normal interfaces | Thousands of moving objects |
| SVG | Icons, diagrams, charts of moderate size | Very many elements |
| Canvas 2D | Many simple shapes, drawing tools | Text access and accessibility without extra work |
| WebGL or WebGPU | 3D, large visual data | Simple pages. Check browser support first |
| Video | Fixed film-like scenes | Interaction |

**Say:** "Before 3D, explain what it shows that a picture cannot. Load it after the main content, offer a still picture, limit the pixel density, pause when it is not visible, release the memory, and test on a weak phone. The page must be complete without it."

For drawing tools and editors plan early: coordinate system, zoom, selection, undo, keyboard, autosave, clipboard, large documents and working together at the same time.

## Interfaces for large, complex products

1. **Map the information first:** objects, their relations and the words users say. Navigation follows this map, not the organisation chart.
2. **Use the same pattern for the same task:** list, detail, edit, history, bulk action.
3. **Roles change content, not only visibility.** A manager and a clerk have different first screens.
4. **Tables are products:** filter, sort, saved views, column choice, selection across pages, export, and clear totals.
5. **Dangerous bulk work:** preview, number of affected items, progress, partial failure, undo.
6. **Working together:** show who is here, what changed, and what happens with a conflict.
7. **Expert speed:** command search, shortcuts and defaults from the last use, always with a visible way too.
8. **Release safely:** small groups first, a way back to the old screen, and help in the right place.

## A design method that works

1. Write the job of the screen and the real text.
2. Sketch three structures in grey, phone first.
3. Choose one, and test it with a task and a person.
4. Set type, spacing and colour through tokens.
5. Build all states with extreme content.
6. Check keyboard, zoom, slow network and small devices.
7. Look at screenshots beside each other and remove what does not help.

## Common mistakes

- Starting with a component library and searching for a purpose later.
- Designing only with perfect short names and nice photos.
- A frame around everything, so that nothing is important.
- Light grey text that looks elegant and cannot be read.
- Hiding navigation on large screens without need.
- Pop-ups on top of pop-ups.
- Moving controls while people use them.
- Hover as the only way to find a function.
- A global store for every small value.
- Adding an animation library to hide weak content.

## Ready prompts

**New page or screen**
```text
Design and build [screen] for [user], who arrives from [place] and must [one action].
Real content: [text and data]. Feeling: [three words], not [opposite].
First show three clearly different directions with a reason from the subject, then
recommend one.
Use our tokens: [file], or propose tokens by role. Build phone first.
Include loading, empty, full, error and no-permission states, and very long content.
Check keyboard, focus, contrast, zoom and reduced motion. Show screenshots and explain
three decisions. Do not invent customer numbers or quotes.
```

**Critique an interface**
```text
Look at [pages or screenshots] as a first-time user who must [task].
Describe what you see first, second and third. Where do you hesitate, and why?
Order the problems by harm: cannot finish, makes mistakes, slow, not beautiful.
For each: evidence on the screen, reason, smallest improvement.
Separate facts from taste. Then name what already works and must stay.
```

**Create a design system**
```text
Study our existing screens and list all colours, sizes, gaps, corners, buttons and
fields.
Show duplicates and contradictions. Propose role-based tokens for light and dark mode, a
type scale, spacing, and the ten most needed components with states and accessibility rules.
Plan a gradual change: which screens first, how old and new live together, and how an
automatic check stops new raw colours. Do not change screens yet.
```

**Make a slow page fast**
```text
The page [address] feels slow for [users, device, network]. Measure first and show the
numbers.
Find the largest cause for: first view, reaction to input, and layout jumps.
Change one thing at a time, measure in the same way, and keep it only if it clearly
helps.
Do not remove functions or accessibility. Finish with a budget that is checked in the
build.
```
