# Pack: Laravel, Symfony, Ruby on Rails, Phoenix

These frameworks decide much for you. Follow their way. Do not rebuild it with your own layers.

## Laravel
**Truth:** laravel.com/docs, choose the installed main version
**Start:** `composer create-project laravel/laravel my-app`, or the Laravel installer with a starter kit that brings sign-in
**Checks:** `php artisan test`, `vendor/bin/pint --test`, Larastan, `composer audit`

- Validation in Form Requests, permission in Policies. Load with the policy, or a user can open someone else's record by changing the number.
- `$fillable` exactly. Never `Model::create($request->all())`.
- One query per row: `with()`, and `Model::preventLazyLoading()` outside production.
- `env()` only in config files. After `config:cache` it returns nothing elsewhere.
- Slow work in queues. Jobs may run twice. Restart workers after each deploy, they keep old code.
- Blade `{{ }}` is safe, `{!! !!}` is not.
- Money in whole cents, `DB::transaction` with `lockForUpdate` for stock.
- Folder and settings structure changed between main versions. Look at the project first.
**Live:** `APP_DEBUG=false`, web root is `public/`, scheduler and queue worker really running, `php artisan migrate --force` as its own step.

## Symfony
**Truth:** symfony.com/doc
**Start:** `composer create-project symfony/skeleton my-app`
Small services with autowiring, Doctrine migrations, Voters for permission, Messenger for jobs, attributes for routes. **Checks:** `bin/console lint:container`, `lint:twig`, PHPUnit, PHPStan.

## Ruby on Rails
**Truth:** guides.rubyonrails.org, api.rubyonrails.org
**Start:** `rails new my_app --database=postgresql`
**Checks:** `bin/rails test`, `bin/rubocop`, `bin/brakeman`, `bundle audit`

- Look at the Gemfile for the defaults of this version: jobs, cache, assets and sign-in changed.
- Load through the owner: `current_user.orders.find(params[:id])`.
- Strong parameters, never permit everything.
- `includes` against one query per row. Strict loading shows them.
- Important rules also as database constraints. `validates uniqueness` alone loses against two requests at the same moment.
- Callbacks only for the record itself. Emails and outside calls go to jobs, after the commit.
- Large tables: add an index concurrently, remove columns in two releases.
- Hotwire first. Add a separate frontend only if screens need it.
**Live:** master key only in the host's secret store, `bin/rails db:migrate` as its own step, job process running.

## Phoenix (Elixir)
**Truth:** hexdocs.pm/phoenix, hexdocs.pm/phoenix_live_view
**Start:** `mix phx.new my_app`
**Checks:** `mix format --check-formatted`, `mix compile --warnings-as-errors`, `mix test`, `mix credo`, `mix sobelow`

- Contexts are the public door to an area. Web code does not call `Repo` directly.
- LiveView: check permission in `mount` **and** in every event. `mount` runs twice, so subscribe only when connected.
- Large lists as streams, not in the socket's memory.
- Let processes crash and restart under a supervisor. Expected errors are `{:error, reason}`.
- Never `String.to_atom` with user text. Atoms are not cleaned up.
- Changesets for all input, constraints in the database.
- Two people act in the same moment (bid, last seat): decide in **one** database transaction with a row lock or a conditional update, and only then broadcast. The order of messages is not proof of who was first.
- The browser reconnects by itself and `mount` runs again. Load the state from the database, not from old messages.
**Live:** `mix release`, settings in `config/runtime.exs`, several nodes connected if live messages must reach all users.
