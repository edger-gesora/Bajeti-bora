# Contributing to Bajeti Bora

## 1. Set up the backend

From the project root:

```bash
python3 -m venv .venv
source .venv/bin/activate
cd backend
pip install -r requirements.txt
```

Create `backend/.env` (never commit this file):

```
DATABASE_URL=your-neon-or-local-database-url
SECRET_KEY=a-long-random-value
JWT_SECRET_KEY=another-long-random-value
CORS_ORIGINS=http://localhost:5173
```

Make a random key with:

```bash
python -c "import secrets; print(secrets.token_hex(32))"
```

Create or update your tables, then run the API:

```bash
flask --app wsgi db upgrade
flask --app wsgi run --debug
```

Always run `flask` commands from inside `backend/`. The API docs are at `http://127.0.0.1:5000/docs`.

## 2. Run the tests

From `backend/`:

```bash
pytest
```

All tests must pass before you open a pull request.

## 3. Branches and pull requests

- Branch off `development`. Name it after your work, for example `feat/debts-routes` or `fix/savings-goal-tests`.
- Open pull requests into `development`, never into `main`.
- Check the **base branch** on the pull request page before you click create.
- Keep commits small, with a message that says what changed and why.
- Edgar reviews against `API_CONTRACT.md`. Mohamed merges. Do not merge your own pull request.
- Before you push, run `git status` and make sure no `.env`, `.venv`, `venv/`, `__pycache__/` or `.db` file is listed.
- If git says the push was rejected ("fetch first"), run `git pull origin development`, then push again.

## 4. Rules for backend code

1. **Contract first.** If a URL, field or status code changes, edit `API_CONTRACT.md` in a pull request before the code.
2. **Ownership.** Every query on private data filters by the logged-in user's id: `int(get_jwt_identity())`. Never take `user_id` from the request body.
3. **Return `404` for records that belong to someone else,** not `403`.
4. **Validate input with a marshmallow schema.** Declare only the fields a client may send. Mark server-set fields `dump_only`.
5. **Use the shared helpers** in `app/utils/responses.py` (`success_response`, `paginated_response`, `error_response`) so every response has the same shape.
6. **Money:** convert incoming amounts with `Decimal(str(value))` before adding them to a `Numeric` column.
7. **Own your files.** Do not edit a file that belongs to someone else. Ask them, or open a pull request they can review.
8. **Write tests** for every route you add, including a test that user B cannot read user A's data.

## 5. Changing the database

1. Edit the model.
2. Import it in `app/models/__init__.py` if it is new. A model file never imports itself.
3. Create the migration: `flask --app wsgi db migrate -m "short message"`.
4. Open the new file in `migrations/versions/` and read it. Check it before you run it.
5. Apply it: `flask --app wsgi db upgrade`.
6. Commit the model and the migration file together.
7. After you pull someone else's migration, run `flask --app wsgi db upgrade`.

## 6. Folder map (backend)

```
backend/
  config.py          settings, read from environment variables
  wsgi.py            starts the app
  app/
    __init__.py      app factory, registers blueprints and /docs
    extensions.py    db, migrate, jwt, ma, bcrypt, cors
    models/          database tables
    schemas/         input validation and output shape
    routes/          the URLs
    services/        business logic (for example the dashboard)
    utils/           responses, errors, security helpers
    static/          openapi.json for the /docs page
  migrations/        database migration files
  tests/             pytest tests
```