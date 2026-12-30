# Ready parts: screens, data, operation
The names are starting points, not a fixed list. Check maintenance, licence, price and the current way of use before choosing.

## Base parts of a screen
React: shadcn/ui, Radix, Headless UI, React Aria, MUI. Vue: Reka UI, Vuetify, PrimeVue. Angular: Angular Material. Svelte: Bits UI. One library for the whole project.
**Traps:** dialogs, menus and selection lists look easy, but focus, keyboard and screen readers are hard. Do not write them yourself.

## Forms
React Hook Form, TanStack Form, VeeValidate, or the forms of the framework. Rules once with Zod, Valibot, Pydantic or Bean Validation, used in the browser **and** on the server.
**Traps:** keep the text after an error. Say beside the field what to do. Block double sending. Warn before leaving. Phone numbers with libphonenumber. Names have no rules.

## Tables
Small: plain HTML table. Sort, filter, columns: TanStack Table. Like Excel, very many rows: AG Grid, Handsontable (check the licence).
**Traps:** many rows need paging, sorting and filtering on the **server**. On a phone show cards or few columns. The selected filter belongs in the address.

## Charts
Recharts, Chart.js, Apache ECharts, Observable Plot, D3 for special forms. See `make-charts`.

## Text editor
Rich text: Tiptap, Lexical, ProseMirror, Quill. Code: CodeMirror, Monaco. Simple: a text field with Markdown.
**Traps:** store the structure of the editor, clean HTML on the server and before showing with DOMPurify or similar. Pasting from Word. Pictures inside. Never write your own.

## Calendar and dates
Calendar view: FullCalendar, Schedule-X. Repeating events: the RRULE standard. Calculating: date-fns, Luxon, Day.js, or the built-in Temporal where it is supported.
**Traps:** store moments in UTC **and** the time zone of an appointment. A birthday is a date without time. The day with 23 or 25 hours. "Every month on the 31st".

## Maps and addresses
MapLibre or Leaflet with a map service, Google Maps, Mapbox. Finding addresses: the service of the same provider.
**Traps:** limit the key to your address. Costs per view. Show the source of the map. Free public map servers are not for products.

## Drag and drop, QR, icons
Moving: dnd-kit, Pragmatic drag and drop, and always another way for the keyboard. QR: `qrcode`. Icons: Lucide, Heroicons, Phosphor. One set only.

## Admin area
Django admin, Filament for Laravel, ActiveAdmin, Refine, React-admin, AdminJS. Internal tools without much code: Retool, Appsmith, Budibase.
**Traps:** the admin area is the most valuable target. Second factor, few rights, record of all actions, not everything on one role.

## Content that others edit
Payload, Strapi, Directus, Sanity, Contentful, WordPress without its own pages. A few pages by one person: Markdown files.

## Numbers and errors in operation
Errors: Sentry, GlitchTip. Use: PostHog, Plausible, Matomo. Logs: Pino, structlog, Logback, Serilog. Measurements: OpenTelemetry, Prometheus, Grafana. "Is it online?": Uptime Kuma or a service.
**Traps:** ask for consent where the law wants it. No passwords, tokens or private text in logs. An alarm must need an action, or people ignore it.

## Switches for new functions
A table in the database is enough at first. More: Unleash, Flagsmith, GrowthBook, LaunchDarkly. Every switch gets an end date.

## Import and export
CSV with a real library, never by splitting at commas. Show a preview, check each row, and report wrong rows with number and reason. All or nothing, or clearly continue. Export runs in the background when it is large. See also `make-documents` for formulas inside cells.
