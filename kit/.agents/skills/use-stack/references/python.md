# Pack: Python web: FastAPI, Django, Flask

## Which one
| Need | Take |
|---|---|
| Typed API, data or AI nearby | FastAPI |
| Accounts, admin area, forms, many tables | Django, for an API with Django REST framework or Django Ninja |
| Very small service, or existing Flask code | Flask |

**Truth:** fastapi.tiangolo.com, docs.djangoproject.com, flask.palletsprojects.com, docs.astral.sh/uv

## Start
```
uv init my-app
cd my-app
uv add "fastapi[standard]"
uv add --dev pytest ruff
uv run fastapi dev main.py
```
Django: `uv add django`, `uv run django-admin startproject config .`, `uv run manage.py startapp orders`.
Existing project with `requirements.txt` or Poetry: keep its tool.

## General rules
- One virtual environment per project, lock file committed. Type hints everywhere, checked by mypy or pyright.
- No changeable default value: `def f(x=None)`, not `def f(x=[])`.
- Time with time zone: `datetime.now(timezone.utc)`. Money as `Decimal` or whole cents.
- Catch only errors you can handle. Never an empty `except`.
- Logging, not `print`. Never log passwords, tokens or full request bodies.

## FastAPI
- `async def` only when everything inside is asynchronous. One blocking call there stops all users. With a normal database driver use plain `def`.
- Separate models for input, output and database. Set the output model, so internal fields cannot leak.
- Refuse unknown input fields where it matters. Check which Pydantic major version is installed: names differ between 1 and 2.
- Database session per request through a dependency, closed also after an error.
- Built-in background tasks die with the process. Real jobs need a queue.
- Tables change through Alembic, never `create_all` in production. Read automatic migrations before running them.

## Django
- Create your own user model **before the first migration**. Changing it later is hard.
- Slow list pages are usually one query per row: `select_related`, `prefetch_related`, and a test with `assertNumQueries`.
- Filter by the signed-in user in the query itself: `get_object_or_404(Order, pk=pk, user=request.user)`.
- `F()` or `select_for_update` for counters and stock. `transaction.on_commit` for emails and jobs.
- Commit migrations. Never edit one that already ran somewhere else.
- Before going live: `manage.py check --deploy`, `DEBUG=False`, exact `ALLOWED_HOSTS`, secret key from the environment.

## Flask
App factory, blueprints per area, CSRF protection for forms, no `debug=True` outside your computer: its debugger can run any code.

## Checks
`uv run ruff check`, `uv run ruff format --check`, type check, `uv run pytest`, migrations from an empty database, and `manage.py makemigrations --check` for Django.

## Live
Uvicorn or Gunicorn with several workers behind a proxy, not the development server. Container with a normal user. Static files through a CDN or WhiteNoise. Workers multiply database connections: workers x pool must stay under the database limit.

## Jobs
Small: a scheduled command. More: Celery, RQ, Dramatiq or Django's own task framework if the version has one. Every job may run twice, so make it safe to repeat. Pass the id, not the object.
