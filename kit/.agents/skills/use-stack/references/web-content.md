# Pack: Astro, plain HTML, htmx, WordPress, shops

## Astro: sites made of content
**Start:** `npm create astro@latest my-site -- --template minimal --yes`
**Truth:** docs.astro.build, or the `astro` server of `use-docs`
**Checks:** `npx astro check`, `npm run build`, look at the page weight

- Pages send no JavaScript unless a component gets a `client:` instruction. Use `client:visible` or `client:idle` before `client:load`.
- Keep articles in content collections with a schema, so a missing title stops the build.
- Use the image component. Give every image real alternative text.
- Decide static or server output per page. Forms and sign-in need a server adapter.

## Plain HTML, CSS and JavaScript
Right for a landing page, a small tool or one form. No build step needed.
- Real elements: `button`, `a`, `label`, `nav`, `main`. One `h1`. Language on the `html` element.
- Modules with `type="module"`. Put text into the page with `textContent`, not `innerHTML`.
- Must work at 320 px width, with keyboard only, and with 200% zoom.
- Set security headers at the host: content security policy, no sniffing, frame rules.
**Checks:** an HTML validator, Lighthouse or axe, all links.

## htmx with server templates
Right for forms, tables and admin pages by a backend team.
- The server returns pieces of HTML. Each address must also work, or fail clearly, when opened directly.
- Keep template escaping on. Add CSRF protection to every changing request.
- Return the right status and show errors: by default htmx does not show content of error answers.
- Move the focus and announce changes for screen readers after replacing a part.
- When screens need much shared state in the browser, use a frontend framework instead.

## WordPress
**Truth:** developer.wordpress.org
- Never change core or a bought theme. Use a child theme or a small plugin.
- In: `sanitize_*`. Out: `esc_html`, `esc_attr`, `esc_url`. Database: `$wpdb->prepare`. Changing actions: nonce **and** `current_user_can`.
- Every plugin is a risk. Few plugins, automatic updates, remove unused ones.
- Backup of files **and** database, and restore it once as a test.
- Try updates on a staging copy first.
**Checks:** PHPCS with the WordPress standard, Plugin Check for plugins.

## Online shops
Take a hosted shop or WooCommerce unless selling itself is unusual. Build your own only with a reason you can name.
- Price, discount, tax and stock are calculated on the server, never taken from the browser.
- An order is paid when the payment provider's signed message says so, not when the customer returns to the thank-you page. The message may arrive twice or late.
- Two people buy the last piece: reserve stock in one database transaction.
- Themes and apps of a shop platform: use its command line, a development store and its own review rules.

## Search engines, for all
One title and description per page, canonical address, sitemap, clean addresses, redirects for old ones, structured data only for things visible on the page.
