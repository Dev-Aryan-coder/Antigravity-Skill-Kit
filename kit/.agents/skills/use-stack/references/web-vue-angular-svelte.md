# Pack: Vue, Nuxt, Angular, Svelte, SvelteKit

## Vue
**Start:** `npm create vue@latest my-app -- --ts --router --pinia --vitest`
**Truth:** vuejs.org, router.vuejs.org, pinia.vuejs.org
**Checks:** `npm run type-check`, `npm run test:unit`, `npm run build`

- Use `<script setup lang="ts">` and the Composition API. Do not mix it with the Options API in new code.
- `ref` for single values, `reactive` only for objects that are never replaced. Taking values out of a reactive object or of props can lose the connection. Check the rule of the installed version.
- `computed` for derived values, `watch` only for effects such as saving or loading.
- Pinia only for state that several pages share. Take values out with `storeToRefs`.
- `v-for` needs a stable `:key`, and not together with `v-if` on the same element.
- `v-html` with user text is a security hole.
- Shared logic goes into composables named `useSomething`, with clean-up in `onUnmounted`.

## Nuxt
**Start:** `npx nuxi@latest init my-app --template minimal --packageManager npm`
**Truth:** nuxt.com/docs, or the `nuxt` server of `use-docs`
**Checks:** `npx nuxi typecheck`, `npm run build`, then `npm run preview`

- Look at the template for the folders. Newer versions keep app code in `app/` and server code in `server/`.
- Load page data with `useFetch` or `useAsyncData`. A plain `$fetch` in setup runs twice, on the server and in the browser.
- State shared between components: `useState` or Pinia. A `ref` outside a function is shared **between different users** on the server.
- `runtimeConfig` is private, `runtimeConfig.public` is visible to everybody.
- Files in `server/api` are public addresses. Check permission and input in each.
- Browser-only parts go into `<ClientOnly>` or `onMounted`.

## Angular
**Start:** `npx @angular/cli@latest new my-app --defaults`
**Truth:** angular.dev. For upgrades use the official update guide and `ng update`, one major version at a time.
**Checks:** `ng build`, `ng test`, `ng lint` after adding a linter

- New code: standalone components, signals for state, `inject()`, the built-in `@if` and `@for`. Follow what the project already uses, and do not mix styles in one feature.
- Check in the template whether zone.js is there. Without it, the screen follows signals, not every changed field.
- Stop subscriptions with `takeUntilDestroyed` or the async pipe.
- For search while typing use `switchMap`, for saving use `concatMap` or `exhaustMap`. The wrong one loses or doubles requests.
- Put HTTP calls into services, sign-in and errors into interceptors. Guards only hide pages. The server must check too.
- Load feature areas lazily through routes.
- Do not bypass the sanitizer with user text.

## Svelte and SvelteKit
**Start:** `npx sv@latest create my-app --template minimal --types ts --no-add-ons`
**Truth:** svelte.dev, or the `svelte` server of `use-docs`, which can also check code
**Checks:** `npm run check`, `npm run build`, Vitest, Playwright

- New projects use runes: `$state`, `$derived`, `$effect`, `$props`. Do not write the old `export let` and `$:` in a runes project.
- `$derived` for calculated values. `$effect` is the last choice.
- Load data in `+page.server.ts` when secrets or the database are needed. `+page.ts` also runs in the browser.
- Never keep user data in module variables on the server. All users share them. Use `event.locals`.
- Use form actions, so forms work before the script has loaded. Validate again on the server.
- Secrets come from the private environment modules. The build stops if browser code imports them. Do not work around that.
- Choose the adapter for the real host before going live. Look into the template for where it is set.

## All of them
Static build: unknown addresses must go to the start file. Server rendering: test with the production build, because hydration problems and leaked state do not show in development.
