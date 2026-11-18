# Savings goals (emergency fund)

All endpoints need the header `Authorization: Bearer <token>`. Each user only sees and changes their own goals. A goal that belongs to someone else returns 404, the same as one that does not exist. Amounts are whole shillings (KSh), never decimals.

### Goal object

  {
      "id": 1,
      "name": "Emergency fund",
      "target_amount": 5000,
      "current_amount": 150,
      "daily_amount": 50,
      "progress_percent": 3,
      "is_complete": false,
      "created_at": "2026-11-18T10:00:00",
      "updated_at": "2026-11-18T10:00:00"
    }

`progress_percent` goes from 0 to 100 and stops at 100. `is_complete` is true once `current_amount` reaches `target_amount`. `daily_amount` can be null.

### Endpoints

- POST /api/savings-goals : create a goal. Body: `name` (text, 1 to 100 characters, required), `target_amount` (whole number above 0, required), `daily_amount` (whole number above 0, optional). Returns 201 with the goal. `current_amount` is not accepted here.
- GET /api/savings-goals : list your goals, newest first. Query: `page` (default 1), `per_page` (default 20, max 100). Returns `{"items": [...], "page": 1, "per_page": 20, "total": 1}`.
- GET /api/savings-goals/<id> : one goal. Returns 200, or 404.
- PUT /api/savings-goals/<id> : update `name`, `target_amount` and/or `daily_amount`. Any field can be left out. Returns 200 with the goal, 400 or 404. `current_amount` is not accepted here.
- DELETE /api/savings-goals/<id> : delete a goal. Returns 204 with no body, or 404.
- PATCH /api/savings-goals/<id>/contribute : add money. Body: `{"amount": 50}` (whole number above 0). The amount is added to `current_amount`. Saving more than the target is allowed. Returns 200 with the goal, 400 or 404.

### Errors

- 400 `{"error": "Validation failed.", "details": {"target_amount": ["Must be greater than 0."]}}`
- 400 `{"error": "No input data provided"}`
- 404 `{"error": "Savings goal not found"}`
- 401 when the token is missing or invalid

  

