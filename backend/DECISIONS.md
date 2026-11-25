# Bajeti Bora: Backend Decisions

This file records the choices the team made and why, so nobody has to guess later. If a decision changes, edit this file in the same pull request as the code.

## 1. API and process

- **Contract first.** `API_CONTRACT.md` is the source of truth. If a field, status code or URL needs to change, the contract changes in a pull request first, then the code follows.
- **Response shapes.**
  - A single item is returned as a plain object, with no `data` wrapper.
  - A list is returned as `{ "items": [...], "page": 1, "per_page": 20, "total": 57 }`.
  - An error is returned as `{ "error": "Message", "details": { "field": ["Reason"] } }`. `details` only appears for validation errors.
  - Deleting returns `204` with no body.
- **Updates use `PUT`** and accept partial bodies. Contribute and withdraw on savings goals use `POST`.
- **No trailing slashes.** Call `/api/products`, not `/api/products/`.
- **API docs** are served at `/docs` (Swagger UI) from `app/static/openapi.json`.

## 2. Security

- **Passwords are hashed** with bcrypt (`app/utils/security.py`). Plain passwords are never stored or returned. The `password_hash` column is 256 characters because hashes are longer than 128.
- **Login uses JWT access tokens** that expire after 1 hour. The token field in responses is called `access_token`.
- **The owner of a record always comes from the token,** never from the request body. A `user_id` in a request body is rejected with `400`, because schemas reject any field they do not declare.
- **JWT identity is stored as text.** Flask-JWT-Extended gives it back as a string, so every route converts it with `int(...)` before using it in a database query.
- **Someone else's record returns `404`, not `403`,** so nobody can discover which ids exist.
- **Wrong email and wrong password give the same `401`,** so attackers cannot find out which emails are registered.
- **CORS is restricted** to the addresses listed in the `CORS_ORIGINS` environment variable. It is not left open.
- **Secrets live in environment variables,** never in code or in git. `.env` is in `.gitignore`.

## 3. Data

- **Database:** PostgreSQL on Neon. Tests use an in-memory SQLite database.
- **Migrations:** Flask-Migrate (Alembic). Every model change needs a migration file, committed with the model. Teammates run `flask --app wsgi db upgrade` after pulling.
- **Products are crowd-sourced.** Any logged-in user can read all products. Only the user who reported a product can edit or delete it.
- **Debts, savings goals, transactions and the dashboard are private** to the owner.
- **Money columns:** savings goals use `Numeric(12, 2)` (exact). Transactions, products and debts currently use `Float`. This is a known inconsistency, kept for now to avoid a risky migration before the demo. Move them to `Numeric` later.
- **Dates:** ISO 8601 text. Date-only fields use `YYYY-MM-DD`. The transaction model stores `trans_date`, and the API calls it `date`.

## 4. Git and deployment

- **Branches:** `main` holds only the final working app. `development` is the shared integration branch. Feature work goes on a branch and reaches `development` through a pull request.
- **Review:** Edgar reviews pull requests against the contract. Mohamed merges.
- **Hosting:** the Flask API runs on Railway, the database on Neon, and the frontend on Netlify.

## 5. Known gaps

- Debts routes are incomplete (no get-one, update, delete, creditors list or strategy endpoint).
- Shopping lists, budgets, insights and price suggestions are in the contract but not built.
- The dashboard response differs from the contract and the contract needs updating.
- `datetime.utcnow()` is deprecated on Python 3.14 and still works.