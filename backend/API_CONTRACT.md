

# Bajeti Bora API Contract

This file is the agreement between the frontend and the APIs it talks to. It says what each endpoint accepts and returns.

**Last updated:** 2026-11-24

> **Contract-First Rule:** If any field, status code, or URL needs to change, it must be submitted as a Pull Request to `API_CONTRACT.md` first, reviewed, and merged before any backend or frontend code changes follow.

## APIs used by the project

| # | API | Owner | Used for | Base URL |
|---|---|---|---|---|
| 1 | **Bajeti Bora backend** (Flask) | Our team | Auth, crowd-sourced Products, Suggested & Saved Shopping Lists, Smart Budgets, Burn Insights & Community Price Suggestions, Debts & Creditor Strategies, Emergency Savings Goals, Dashboard, and Transactions | `http://localhost:5000/api` (local) |
| 2 | **World Bank Indicators API** | The World Bank (external) | Kenya inflation data shown by the frontend | `https://api.worldbank.org/v2` |

### Environment variables

The frontend's `VITE_API_BASE_URL` holds the World Bank address. The backend needs its **own** variable so the two never get mixed up:

| Variable | Points to | Example |
|---|---|---|
| `VITE_API_BASE_URL` | World Bank API (existing) | `https://api.worldbank.org/v2` |
| `VITE_BACKEND_URL` | Bajeti Bora backend (new) | `http://localhost:5000/api` |

---

# Part 1: Bajeti Bora backend API

## General & Shared Rules

| Rule | Value |
|---|---|
| Base URL (local) | `http://localhost:5000/api` |
| Format | JSON in and out. Send `Content-Type: application/json` |
| Login | Send the JWT access token in a header: `Authorization: Bearer <token>` |
| Money | Kenyan shillings (KSh), sent as JSON numbers such as `210` or `199.5` |
| Dates | ISO 8601 text, for example `2026-11-17T11:20:00` (or `YYYY-MM-DD` for date fields) |
| Trailing slashes | Call all endpoints **without** a trailing slash: `/api/products`, not `/api/products/` |

### Ownership & Access Control Rules

1. **Every record is owned by one user.**
2. **Owner comes from the JWT token:** The server sets the record owner (`user_id`) exclusively from the authenticated JWT token—never from the request body. Any `user_id` sent in a request payload is rejected with `400`.
3. **404 over 403:** Attempting to access or modify someone else's private record (or edit/delete another user's product or price suggestion) always returns **`404`**, never `403`, so unauthorized users cannot probe valid IDs.

### Standard List & Error Formats

**Paginated Lists (`200`):**

```json
{
  "items": [{ "id": 1, "...": "..." }],
  "page": 1,
  "per_page": 20,
  "total": 1
}
```

**Errors (`400`, `404`):**

```json
{
  "error": "Validation failed.",
  "details": {
    "price": ["Must be greater than 0."]
  }
}
```

`details` is only present for validation errors (status `400`). Token problems (`401`, `422`) come from Flask-JWT-Extended in its default format (for example `{ "msg": "Missing Authorization Header" }`).

### Status codes

| Code | Meaning |
|---|---|
| 200 | OK |
| 201 | Created |
| 204 | Deleted, no body |
| 400 | Bad or missing data |
| 401 | Not logged in, or the token is missing or expired |
| 404 | Not found, or it belongs to another user |
| 422 | The token is malformed (Flask-JWT-Extended default) |

---

## 1. Auth & User Profile (Owner: Jeff)

Handles user registration, login, retrieving the current user profile, and saving income/occupation profile details used to generate personalized budget suggestions.

### Endpoints

| Method | Path | Auth Required | What it does | Success |
|---|---|---|---|---|
| POST | `/api/auth/register` | No | Create a new user account | 201 |
| POST | `/api/auth/login` | No | Authenticate and receive a JWT access token | 200 |
| GET | `/api/auth/me` | Yes | Get the currently logged-in user's profile | 200 |
| PUT | `/api/auth/me` | Yes | Update user profile (e.g., occupation, monthly/weekly income) | 200 |

### User object

```json
{
  "id": 1,
  "name": "Jefferson",
  "email": "jefferson@example.com",
  "occupation": "Boda Boda Rider",
  "income_frequency": "monthly",
  "income_amount": 25000,
  "created_at": "2026-11-17T11:20:00"
}
```

| Field | Type | Required on register | Rules |
|---|---|---|---|
| `id` | integer | no | Set by the server. Read only |
| `name` | text | yes | 1 to 100 characters |
| `email` | text | yes | Valid unique email |
| `password` | text | yes | Minimum 6 characters (write only, never returned) |
| `occupation` | text or null | no | Optional label (e.g., `Mama Mboga`, `Boda Boda Rider`, `Salaried`) |
| `income_frequency` | text | no | One of: `daily`, `weekly`, `monthly`. Defaults to `monthly` |
| `income_amount` | number or null | no | Greater than `0` when provided |
| `created_at` | date and time | no | Set by the server. Read only |

### POST /api/auth/register

Request:

```json
{
  "name": "Jefferson",
  "email": "jefferson@example.com",
  "password": "strongpassword123",
  "occupation": "Boda Boda Rider",
  "income_frequency": "monthly",
  "income_amount": 25000
}
```

Response `201`:

```json
{
  "access_token": "<jwt_token>",
  "user": {
    "id": 1,
    "name": "Jefferson",
    "email": "jefferson@example.com",
    "occupation": "Boda Boda Rider",
    "income_frequency": "monthly",
    "income_amount": 25000,
    "created_at": "2026-11-17T11:20:00"
  }
}
```

### POST /api/auth/login

Request:

```json
{
  "email": "jefferson@example.com",
  "password": "strongpassword123"
}
```

Response `200`: Returns `{ "access_token": "<jwt_token>", "user": { ... } }`. Response `401` if credentials are invalid.

### GET /api/auth/me & PUT /api/auth/me

- `GET /api/auth/me` returns `200` with the authenticated `user` object.
- `PUT /api/auth/me` accepts partial updates (`name`, `occupation`, `income_frequency`, `income_amount`) and returns `200` with the updated `user` object.

---

## 2. Products (Crowd-Sourced Price Board)

The price board is **crowd-sourced**:

- **Read access:** Any logged-in user can read **all** submitted prices across the platform (`GET /api/products` and `GET /api/products/<id>`).
- **Write/Delete access:** Every price entry belongs to the reporter who submitted it. **Only the original reporter can edit (`PUT`) or delete (`DELETE`) their own product entry.** Attempting to edit or delete another user's product returns `404`.

### Product object

```json
{
  "id": 1,
  "name": "Rice",
  "unit": "2kg",
  "category": "Food",
  "price": 210,
  "previous_price": 225,
  "store": "Naivas",
  "town": "Nairobi",
  "is_essential": true,
  "reported_by": "Edger Gesora",
  "created_at": "2026-11-17T11:20:00"
}
```

| Field | Type | Required on create | Rules |
|---|---|---|---|
| `id` | integer | no | Set by the server. Read only |
| `name` | text | yes | 1 to 120 characters |
| `category` | text | yes | One of: `Food`, `Drinks`, `Household`, `Personal Care`, `Energy & Utilities` |
| `price` | number | yes | Greater than 0 |
| `previous_price` | number or null | no | Greater than 0 when given. Used to work out savings |
| `store` | text | yes | 1 to 80 characters, for example `Naivas` |
| `town` | text | no | 1 to 80 characters. Defaults to `Nairobi` |
| `unit` | text or null | no | Up to 40 characters, for example `2kg` |
| `is_essential` | boolean | no | Defaults to `false`. Marks staple Kenyan household items (e.g., Unga, Sugar, Cooking Oil, Milk, Soap) |
| `reported_by` | text | no | Derived from the owner's user record. Read only |
| `created_at` | date and time | no | Set by the server. Read only |

### Endpoints

| Method | Path | What it does | Success |
|---|---|---|---|
| GET | `/api/products` | List all crowd-sourced products | 200 |
| POST | `/api/products` | Submit a new product price | 201 |
| GET | `/api/products/<id>` | Get one product (any logged-in user) | 200 |
| PUT | `/api/products/<id>` | Update a product (reporter only) | 200 |
| DELETE | `/api/products/<id>` | Delete a product (reporter only) | 204 |

### GET /api/products

Query parameters (all optional):

| Parameter | Example | Meaning |
|---|---|---|
| `category` | `Food` | Only products in this category |
| `town` | `nairobi` | Only products in this town (not case sensitive) |
| `q` | `maize` | Name contains this text (not case sensitive) |
| `essential` | `true` | Filter for basic household essentials (`true` or `false`) |
| `page` | `2` | Page number, starting at 1. Default 1 |
| `per_page` | `20` | Products per page. Default 20, maximum 100 |

Newest products come first. Returns standard paginated list `{ items, page, per_page, total }`.

### POST /api/products

Request:

```json
{
  "name": "Rice",
  "unit": "2kg",
  "category": "Food",
  "price": 210,
  "previous_price": 225,
  "store": "Naivas",
  "town": "Nairobi",
  "is_essential": true
}
```

Response `201`: The created product object.

### PUT /api/products/<id>

Send only the fields to change (`{ "price": 199.5 }`). Response `200`: Updated product object. Response `404` if not found or not reported by the current user.

### DELETE /api/products/<id>

Response `204` with no body. Response `404` if not found or not reported by the current user.

---

## 3. Suggested & Saved Shopping Lists

Saves the user the effort of picking items from scratch on every login. When a user requests or initializes their shopping list, the backend pre-populates a **suggested list of basic Kenyan household essentials** (matching cheapest available crowd-sourced prices in their town), and persists their active list so they can return mid-month or at month-end to check off, add, or remove items. **Private to the owner.**

### Endpoints

| Method | Path | What it does | Success |
|---|---|---|---|
| GET | `/api/shopping-list/suggested` | Get default suggested essentials list with cheapest local prices | 200 |
| GET | `/api/shopping-list` | Get the user's persisted active shopping list | 200 |
| POST | `/api/shopping-list/items` | Add an item (or reset/load suggested essentials) to the saved list | 201 |
| PUT | `/api/shopping-list/items/<item_id>` | Update quantity, custom price, or `checked` status of a list item | 200 |
| DELETE | `/api/shopping-list/items/<item_id>` | Remove an essential or custom item from the saved list | 204 |

### Shopping List object (`GET /api/shopping-list`)

If the user has not saved a list yet, the backend automatically initializes one from the suggested essentials template so it is immediately ready to edit.

```json
{
  "id": 1,
  "name": "November Essentials",
  "total_estimated_cost": 3450,
  "updated_at": "2026-11-17T14:30:00",
  "items": [
    {
      "id": 10,
      "product_id": 1,
      "name": "Maize Flour (Unga)",
      "unit": "2kg",
      "category": "Food",
      "quantity": 2,
      "unit_price": 165,
      "store": "Naivas",
      "is_essential": true,
      "checked": false
    },
    {
      "id": 11,
      "product_id": null,
      "name": "Cooking Oil",
      "unit": "1L",
      "category": "Food",
      "quantity": 1,
      "unit_price": 320,
      "store": "Quickmart",
      "is_essential": true,
      "checked": true
    }
  ]
}
```

### POST /api/shopping-list/items

Supports adding a single item OR bulk-loading the suggested essentials (`"load_suggested": true`).

Request (single item):

```json
{
  "product_id": 1,
  "name": "Rice",
  "unit": "2kg",
  "category": "Food",
  "quantity": 1,
  "unit_price": 210,
  "store": "Naivas"
}
```

Response `201`: Returns the updated Shopping List object with recalculated `total_estimated_cost`.

### PUT /api/shopping-list/items/<item_id>

Request:

```json
{
  "quantity": 3,
  "checked": true
}
```

Response `200`: Returns the updated Shopping List object. Response `404` if the item does not belong to the user's list.

---

## 4. Smart Budgets, Burn Insights & Community Price Suggestions

Generates a realistic, editable monthly budget based on the user's income, calculates the remaining surplus, recommends how to divide surplus between active debt repayment and emergency savings, and analyses transaction spending to identify the highest-spend category. It also supports community-discovered price suggestions with location details.

### Endpoints

| Method | Path | What it does | Success |
|---|---|---|---|
| GET | `/api/budget/suggest` | Generate suggested category allocations from the user's income; does not save a budget | 200 |
| GET | `/api/budget` | Get the user's saved budget for a calendar month | 200 |
| PUT | `/api/budget` | Create or update the user's budget for a calendar month | 201 (created), 200 (updated) |
| GET | `/api/budget/insights` | Analyse monthly expense transactions and return practical saving tips | 200 |
| GET | `/api/price-suggestions` | List community-discovered price deals across towns, estates & addresses | 200 |
| POST | `/api/price-suggestions` | Share a good price found locally (location, town, estate, address & search duration) | 201 |
| GET | `/api/price-suggestions/<id>` | Get one community price suggestion (any logged-in user) | 200 |
| PUT | `/api/price-suggestions/<id>` | Update your price suggestion (reporter only) | 200 |
| DELETE | `/api/price-suggestions/<id>` | Delete your price suggestion (reporter only) | 204 |

### Monthly budget rules

Budgets are saved separately for each calendar month using the `month` field in `YYYY-MM` format (for example, `2026-11`). If `month` is omitted, the current calendar month is used.

The budget belongs to the authenticated user. The server gets `user_id` from the JWT; clients must not send it.

Income is treated as a monthly amount:

| Profile income frequency | Monthly amount used |
|---|---|
| `daily` | Daily income multiplied by 30 |
| `weekly` | Weekly income multiplied by 4.33 |
| `monthly` | Monthly income unchanged |

The optional `income` query parameter on `GET /api/budget/suggest` overrides profile income and is treated as a monthly amount. It must be greater than 0.

Suggested allocations are generated using the supported category suggestions. The user can edit each category's `user_amount`. The sum of all category allocations cannot exceed income.

The server calculates:

- `total_allocated`: sum of all category `user_amount` values.
- `estimated_savings`: monthly income minus `total_allocated`.
- `surplus_recommendation`: how the remaining surplus is allocated.

Surplus recommendation rules:

- If there is no surplus, the strategy is `no_surplus` and both recommended amounts are zero.
- If the user has active debts, 70% of the surplus is recommended for debt repayment, capped at the user's remaining active debt. The remainder is recommended for emergency savings. The strategy is `debt_and_emergency_split`.
- If the user has no active debts, all surplus is recommended for emergency savings. The strategy is `emergency_savings`.

The debt recommendation is based on the total remaining balance of active debts. It does not rank debts by interest rate or priority.

### GET /api/budget/suggest

Optional query parameters:

| Parameter | Example | Meaning |
|---|---|---|
| `income` | `25000` | Override profile income. Treated as a monthly amount and must be greater than 0 |

Response `200`: Suggested budget object. Suggestions are not saved by this endpoint.

### GET /api/budget

Optional query parameter:

| Parameter | Example | Meaning |
|---|---|---|
| `month` | `2026-11` | Calendar month to retrieve, in `YYYY-MM` format. Defaults to the current month |

Response `200`: The saved budget object for that user and month. Response `404` if no budget has been saved for the requested month. Response `400` if the month is invalid.

### Budget object

```json
{
  "id": 1,
  "month": "2026-11",
  "income": 25000,
  "categories": [
    { "category": "Rent", "suggested_amount": 10000, "user_amount": 6000 },
    { "category": "Food & Essentials", "suggested_amount": 7500, "user_amount": 7000 },
    { "category": "Transport & Fuel", "suggested_amount": 3000, "user_amount": 3000 },
    { "category": "Utilities (Gas & Electricity)", "suggested_amount": 2500, "user_amount": 2500 }
  ],
  "total_allocated": 18500,
  "estimated_savings": 6500,
  "surplus_recommendation": {
    "strategy": "debt_and_emergency_split",
    "recommended_debt_payment": 4550,
    "recommended_emergency_savings": 1950,
    "reason": "You have active debt. We recommend KSh 4,550 toward debt and KSh 1,950 toward emergency savings."
  },
  "created_at": "2026-11-17T11:20:00",
  "updated_at": "2026-11-17T11:20:00"
}
```

### PUT /api/budget

Creates a budget if one does not yet exist for the selected month, or updates the existing budget for that month. If `month` is omitted, the current calendar month is used. The server recalculates `total_allocated`, `estimated_savings`, and `surplus_recommendation`.

Request:

```json
{
  "month": "2026-11",
  "income": 25000,
  "categories": [
    { "category": "Rent", "user_amount": 6000 },
    { "category": "Food & Essentials", "user_amount": 7000 },
    { "category": "Transport & Fuel", "user_amount": 3000 },
    { "category": "Utilities (Gas & Electricity)", "user_amount": 2500 }
  ]
}
```

- Response `201`: Budget created for the selected month.
- Response `200`: Existing budget updated.
- Response `400`: Invalid month, invalid or missing budget data, or category allocations exceed income.

### GET /api/budget/insights

Analyses the logged-in user's expense transactions for one calendar month. The highest-spend category is selected by summing expense transactions in each category. `burn_percentage_of_income` is the top category's total divided by the monthly income, multiplied by 100; it is not a percentage of total expenses.

The endpoint uses the saved budget's income for the selected month when a budget exists. Otherwise, it uses the user's profile income converted to a monthly amount using the frequency rules above.

Optional query parameter:

| Parameter | Example | Meaning |
|---|---|---|
| `month` | `2026-11` | Calendar month to analyse, in `YYYY-MM` format. Defaults to the current month |

Response `200` when expenses exist:

```json
{
  "top_burn_category": "Utilities (Gas & Electricity)",
  "burn_percentage_of_income": 22.5,
  "insights": [
    {
      "id": "insight-gas-01",
      "category": "Utilities (Gas & Electricity)",
      "type": "cheaper_alternative",
      "severity": "high",
      "title": "Review Cooking Gas Costs",
      "message": "Compare refill prices from local vendors and check for energy-efficient cooking options.",
      "search_query": "cooking gas"
    },
    {
      "id": "insight-elec-01",
      "category": "Utilities (Gas & Electricity)",
      "type": "cheaper_alternative",
      "severity": "medium",
      "title": "Reduce Electricity Costs",
      "message": "Consider energy-efficient bulbs and switch off appliances when they are not in use.",
      "search_query": "energy saving bulb"
    },
    {
      "id": "insight-habit-01",
      "category": "Utilities (Gas & Electricity)",
      "type": "habit_tip",
      "severity": "low",
      "title": "Plan Your Electricity Use",
      "message": "Group activities that use electricity together where practical to avoid unnecessary usage.",
      "search_query": null
    }
  ]
}
```

If there are no expense transactions for the selected month, response `200`:

```json
{
  "top_burn_category": null,
  "burn_percentage_of_income": 0,
  "insights": []
}
```

Response `400` if monthly income is unavailable or invalid, or if the month parameter is invalid.

When `search_query` is present, the frontend can pass it to `GET /api/products?q=<search_query>` or `GET /api/price-suggestions?q=<search_query>` to look for matching local prices.

### Community Price Suggestions (`/api/price-suggestions`)

Because the app alone cannot catch every bargain across every neighborhood, users can report specific deals they personally hunted down—including the **exact location (town, estate, and physical address)**, the **price**, and **how long they spent looking for it**—so other community members save time and money.

- **Read access:** Any logged-in user can read **all** community price suggestions (`GET /api/price-suggestions` and `GET /api/price-suggestions/<id>`).
- **Write/Delete access:** Only the original reporter who posted the suggestion can edit (`PUT`) or delete (`DELETE`) it (`404` otherwise).

#### Price Suggestion object

```json
{
  "id": 1,
  "item_name": "6kg Gas Cylinder Refill",
  "category": "Energy & Utilities",
  "price": 1150,
  "town": "Nairobi",
  "estate": "Kasarani",
  "address": "Seasons Road, next to Stage 26 Depot",
  "search_duration": "3 days",
  "notes": "Cheapest refill spot in the area, open until 8pm",
  "reported_by": "Edger Gesora",
  "created_at": "2026-11-17T15:10:00"
}
```

| Field | Type | Required on create | Rules |
|---|---|---|---|
| `id` | integer | no | Set by the server. Read only |
| `item_name` | text | yes | 1 to 120 characters (e.g., `6kg Gas Cylinder Refill`, `Solar Bulb 15W`) |
| `category` | text | no | One of: `Food`, `Drinks`, `Household`, `Personal Care`, `Energy & Utilities`, `Other`. Defaults to `Other` |
| `price` | number | yes | Greater than 0 |
| `town` | text | yes | 1 to 80 characters (e.g., `Nairobi`, `Nakuru`, `Mombasa`) |
| `estate` | text | yes | 1 to 80 characters (e.g., `Kasarani`, `Rongai`, `Bamburi`) |
| `address` | text | yes | 1 to 160 characters (specific shop name, street, landmark, or market stall) |
| `search_duration` | text | yes | 1 to 60 characters describing how long the user looked for the deal (e.g., `2 days`, `1 week`, `3 hours`) |
| `notes` | text or null | no | Up to 255 characters for extra directions or deal tips |
| `reported_by` | text | no | Derived from the owner's user record. Read only |
| `created_at` | date and time | no | Set by the server. Read only |

#### GET /api/price-suggestions

Query parameters (all optional):

| Parameter | Example | Meaning |
|---|---|---|
| `q` | `solar bulb` | Item name contains this text (not case sensitive) |
| `town` | `nairobi` | Filter by town (not case sensitive) |
| `estate` | `kasarani` | Filter by estate/neighborhood (not case sensitive) |
| `category` | `Energy & Utilities` | Filter by category |
| `page` | `1` | Page number, starting at 1. Default 1 |
| `per_page` | `20` | Items per page. Default 20, maximum 100 |

Newest suggestions come first. Returns standard paginated list `{ items, page, per_page, total }`.

#### POST /api/price-suggestions

Request:

```json
{
  "item_name": "6kg Gas Cylinder Refill",
  "category": "Energy & Utilities",
  "price": 1150,
  "town": "Nairobi",
  "estate": "Kasarani",
  "address": "Seasons Road, next to Stage 26 Depot",
  "search_duration": "3 days",
  "notes": "Cheapest refill spot in the area"
}
```

Response `201`: The created Price Suggestion object. Response `400` if required fields are missing or invalid.

#### PUT /api/price-suggestions/<id> & DELETE /api/price-suggestions/<id>

- `PUT` accepts partial updates and returns `200` with the updated object.
- `DELETE` returns `204` with no body.
- Both return `404` if not found or not owned by the current user.


---

## 5. Debt Management

Debt Management allows authenticated users to record debts, track manually
entered interest, record repayments, and generate repayment allocation plans.

All endpoints require JWT authentication.

Base path: `/api`

### 5.1 Debt Object

Example:

{
  "id": 1,
  "user_id": 5,
  "title": "Fuliza / M-Shwari Loan",
  "creditor": "M-Pesa / Fuliza",
  "creditor_type": "mobile_money",
  "amount": 15000.00,
  "interest_rate": 18.00,
  "interest_period": "monthly",
  "interest_amount": 2700.00,
  "total_payable": 17700.00,
  "amount_paid": 5000.00,
  "remaining_amount": 12700.00,
  "due_date": "2026-12-31",
  "status": "active",
  "created_at": "2026-11-24T11:20:00"
}

### 5.2 Debt Fields

| Field | Type | Required | Description |
|---|---|---|---|
| id | integer | No | Server-generated debt ID. |
| user_id | integer | No | Owner of the debt; server-generated. |
| title | string | Yes | Debt title, 1–120 characters. |
| creditor | string | Yes | Creditor name, 1–100 characters. |
| creditor_type | string | No | mobile_money, bank, sacco, microfinance, personal, other. Defaults to other. |
| amount | number | Yes | Original principal; must be greater than zero. |
| interest_rate | number or null | No | Lender-provided percentage, such as 18.00. Must be non-negative. |
| interest_period | string | No | daily, monthly, annually, one_time. Defaults to monthly. |
| interest_amount | number | No | Actual interest amount manually entered in KSh. Defaults to 0. |
| total_payable | number | No | Server-calculated amount + interest_amount. |
| amount_paid | number | No | Total repayments recorded. Defaults to 0 and cannot exceed total_payable. |
| remaining_amount | number | No | Server-calculated outstanding balance. |
| due_date | string or null | No | Due date in YYYY-MM-DD format. |
| status | string | No | Server-calculated active or paid. |
| created_at | datetime | No | Server-generated creation timestamp. |

### 5.3 Interest Calculation Rules

Interest is entered manually.

The API does not automatically calculate, accrue, compound, or add interest
based on interest_rate or interest_period.

The interest rate and period are stored as lender-provided reference
information. The user enters the actual interest amount charged by the lender.

Calculations:

total_payable = amount + interest_amount

remaining_amount = max(total_payable - amount_paid, 0)

status = "paid" when amount_paid >= total_payable

status = "active" when amount_paid < total_payable

Example:

Principal: KSh 15,000
Interest rate: 18% monthly
Manually entered interest: KSh 2,700
Total payable: KSh 17,700
Amount paid: KSh 5,000
Remaining balance: KSh 12,700

The 18% rate is not used to calculate the KSh 2,700 automatically.

Existing debts migrated from the previous system receive:
- interest_rate: null
- interest_period: monthly
- interest_amount: 0

This preserves their existing balances.

### 5.4 Creditor List

GET /api/debts/creditors

Returns the available suggested creditors.

Example response:

{
  "creditors": [
    {"name": "M-Pesa / Fuliza", "type": "mobile_money"},
    {"name": "M-Shwari", "type": "mobile_money"},
    {"name": "KCB M-Pesa", "type": "mobile_money"},
    {"name": "KCB Bank", "type": "bank"},
    {"name": "Equity Bank", "type": "bank"},
    {"name": "Co-operative Bank", "type": "bank"},
    {"name": "NCBA Bank", "type": "bank"},
    {"name": "HELB", "type": "other"},
    {"name": "Local SACCO / Chama", "type": "sacco"}
  ]
}

Users may also enter a custom creditor.

### 5.5 List Debts

GET /api/debts

Optional query parameters:

- page: page number; defaults to 1.
- per_page: records per page; defaults to 20 and is limited to 100.
- status: active or paid.

Example:

GET /api/debts?page=1&per_page=20&status=active

Example response:

{
  "items": [
    {
      "id": 1,
      "title": "Fuliza Loan",
      "creditor": "M-Pesa / Fuliza",
      "creditor_type": "mobile_money",
      "amount": 15000.00,
      "interest_rate": 18.00,
      "interest_period": "monthly",
      "interest_amount": 2700.00,
      "total_payable": 17700.00,
      "amount_paid": 5000.00,
      "remaining_amount": 12700.00,
      "due_date": "2026-12-31",
      "status": "active",
      "created_at": "2026-11-24T11:20:00"
    }
  ],
  "page": 1,
  "per_page": 20,
  "total": 1
}

### 5.6 Create Debt

POST /api/debts

Example request:

{
  "title": "Fuliza Loan",
  "creditor": "M-Pesa / Fuliza",
  "creditor_type": "mobile_money",
  "amount": 15000,
  "interest_rate": 18,
  "interest_period": "monthly",
  "interest_amount": 2700,
  "amount_paid": 5000,
  "due_date": "2026-12-31"
}

Required fields:
- title
- creditor
- amount

Optional fields:
- creditor_type
- interest_rate
- interest_period
- interest_amount
- amount_paid
- due_date

Defaults:
- creditor_type: other
- interest_rate: null
- interest_period: monthly
- interest_amount: 0
- amount_paid: 0
- due_date: null

The API calculates total_payable, remaining_amount, and status.

Success: 201 Created.

### 5.7 Get One Debt

GET /api/debts/{id}

Returns one debt belonging to the authenticated user.

Success: 200 OK.

Not found or not owned by the authenticated user: 404.

### 5.8 Update Debt

PUT /api/debts/{id}

Supports partial updates.

Example request:

{
  "interest_rate": 20,
  "interest_period": "monthly",
  "interest_amount": 3000
}

Another example, recording a repayment:

{
  "amount_paid": 8000
}

The API recalculates total_payable, remaining_amount, and status.

The amount_paid value cannot exceed total_payable.

Success: 200 OK.

### 5.9 Delete Debt

DELETE /api/debts/{id}

Deletes a debt belonging to the authenticated user.

Success: 204 No Content.

### 5.10 Repayment Strategy

POST /api/debts/strategy

Request:

{
  "available_amount": 10000,
  "debt_ids": [1, 2, 3]
}

Fields:
- available_amount: required positive amount available for repayment.
- debt_ids: optional list of debt IDs to include. If omitted, all active debts are considered.

The strategy uses each debt's interest-inclusive remaining_amount.

Debts are prioritised by earliest due date, followed by creation date.
Debts without due dates are considered after debts with due dates.

The strategy does not claim to calculate the mathematically lowest-interest
repayment method. Interest rates and periods are included for reference only.

Example response:

{
  "total_remaining_debt": 12700,
  "available_amount": 10000,
  "allocated_amount": 10000,
  "unallocated_amount": 0,
  "recommended_plan": [
    {
      "debt_id": 1,
      "creditor": "M-Pesa / Fuliza",
      "suggested_payment": 10000
    }
  ],
  "summary": "The available amount has been allocated in due-date priority order. Some debt balances may remain.",
  "allocations": [
    {
      "debt_id": 1,
      "creditor": "M-Pesa / Fuliza",
      "interest_rate": 18,
      "interest_period": "monthly",
      "interest_amount": 2700,
      "total_payable": 17700,
      "remaining_amount": 12700,
      "suggested_payment": 10000,
      "priority_reason": "Due date: 2026-12-31. Earlier due dates are prioritised."
    }
  ],
  "strategy_note": "Interest rates are shown for reference only. Interest is entered manually and is not automatically accrued. This plan prioritises due dates, not the mathematically lowest-interest repayment method."
}

### 5.11 Error Responses

Validation error:

{
  "error": "Validation failed.",
  "details": {
    "amount": ["Must be greater than or equal to 0.01."]
  }
}

Other errors:

- 400: Invalid request or validation error.
- 401: Authentication required or invalid token.
- 404: Debt not found or not owned by the authenticated user.
- 500: Unexpected server error.


## 6. Savings Goals & Emergency Funds (Owner: Yakin)

Tracks personal savings targets and emergency funds. Supports **weekly or monthly** goal frequencies, incremental contributions (`contribute`), and **flexible withdrawals (`withdraw`)** every 3–4 days, weekly, or monthly so users can access their emergency funds whenever an urgent need arises. **Private to the owner.**

### Savings Goal object

```json
{
  "id": 1,
  "title": "Emergency Fund",
  "goal_type": "emergency",
  "frequency": "weekly",
  "withdrawal_window_days": 3,
  "target_amount": 50000,
  "saved_amount": 12500,
  "last_withdrawal_at": null,
  "deadline": "2027-06-30",
  "created_at": "2026-11-17T11:20:00"
}
```

| Field | Type | Required on create | Rules |
|---|---|---|---|
| `id` | integer | no | Set by the server. Read only |
| `title` | text | yes | 1 to 120 characters |
| `goal_type` | text | no | One of: `emergency`, `general`. Defaults to `general` |
| `frequency` | text | no | Target saving cadence: `weekly` or `monthly`. Defaults to `monthly` |
| `withdrawal_window_days` | integer | no | Minimum days between withdrawals for emergency funds: `3`, `4`, `7` (weekly), or `30` (monthly). Defaults to `3` for `emergency` goals |
| `target_amount` | number | yes | Greater than 0 |
| `saved_amount` | number | no | `0` or greater. Defaults to `0` |
| `last_withdrawal_at` | date and time or null | no | Updated automatically when funds are withdrawn. Read only |
| `deadline` | date string | no | `YYYY-MM-DD` format, or `null` |
| `created_at` | date and time | no | Set by the server. Read only |

### Endpoints

| Method | Path | What it does | Success |
|---|---|---|---|
| GET | `/api/savings-goals` | List your savings goals (`?page=1&per_page=20`) | 200 |
| POST | `/api/savings-goals` | Create a new savings or emergency goal | 201 |
| GET | `/api/savings-goals/<id>` | Get one savings goal | 200 |
| PUT | `/api/savings-goals/<id>` | Update a savings goal | 200 |
| DELETE | `/api/savings-goals/<id>` | Delete a savings goal | 204 |
| POST | `/api/savings-goals/<id>/contribute` | Add funds to `saved_amount` | 200 |
| POST | `/api/savings-goals/<id>/withdraw` | Withdraw emergency funds from `saved_amount` | 200 |

### POST /api/savings-goals/<id>/contribute

Adds the specified `amount` to the goal's existing `saved_amount`. Rejects `0` or negative numbers with `400`.

Request:

```json
{
  "amount": 2500
}
```

Response `200`: The updated Savings Goal object with the new `saved_amount`. Response `400` if `amount <= 0` or missing. Response `404` if not found or owned by another user.

### POST /api/savings-goals/<id>/withdraw

Subtracts the specified `amount` from `saved_amount` so the user can handle real-life emergencies (allowed every 3–4 days, weekly, or monthly per the goal's schedule).

Request:

```json
{
  "amount": 1500,
  "reason": "Urgent medical expense"
}
```

Response `200`: The updated Savings Goal object with reduced `saved_amount` and updated `last_withdrawal_at`.

Response `400`: If `amount <= 0`, if `amount > saved_amount` ("Insufficient saved funds"), or if the withdrawal window cooldown has not elapsed yet.

Response `404`: If not found or owned by another user.

---

## 7. Dashboard (Owner: Jeff)

Provides aggregated financial summaries for the currently logged-in user.

### Endpoints

| Method | Path | What it does | Success |
|---|---|---|---|
| GET | `/api/dashboard` | Get summary totals for the logged-in user | 200 |

### GET /api/dashboard

Response `200`:

```json
{
  "total_income": 85000,
  "total_expenses": 42300,
  "total_debt": 35000,
  "total_savings": 12500,
  "expenses_by_category": [
    { "category": "Food", "total": 18500 },
    { "category": "Rent", "total": 15000 },
    { "category": "Transport", "total": 8800 }
  ]
}
```

**Note:** `total_debt` reflects remaining unpaid debt (`amount - amount_paid`).

---

## 8. Transactions (Owner: Moha)

Tracks personal income and expenses for the logged-in user. **Private to the owner.**

### Transaction object

```json
{
  "id": 1,
  "type": "expense",
  "amount": 1200,
  "category": "Food",
  "description": "Weekly groceries at Naivas",
  "date": "2026-11-17",
  "created_at": "2026-11-17T11:20:00"
}
```

| Field | Type | Required on create | Rules |
|---|---|---|---|
| `id` | integer | no | Set by the server. Read only |
| `type` | text | yes | Must be `income` or `expense` |
| `amount` | number | yes | Greater than 0 |
| `category` | text | yes | 1 to 80 characters (e.g. `Salary`, `Food`, `Rent`, `Transport`) |
| `description` | text or null | no | Up to 255 characters |
| `date` | date string | no | `YYYY-MM-DD` format. Defaults to today's date |
| `created_at` | date and time | no | Set by the server. Read only |

### Endpoints

| Method | Path | What it does | Success |
|---|---|---|---|
| GET | `/api/transactions` | List your transactions | 200 |
| POST | `/api/transactions` | Record a new transaction | 201 |
| GET | `/api/transactions/<id>` | Get one transaction | 200 |
| PUT | `/api/transactions/<id>` | Update a transaction | 200 |
| DELETE | `/api/transactions/<id>` | Delete a transaction | 204 |

### GET /api/transactions

Query parameters (all optional):

| Parameter | Example | Meaning |
|---|---|---|
| `type` | `expense` | Filter by `income` or `expense` |
| `category` | `Food` | Filter by category (not case sensitive) |
| `from` | `2026-11-01` | Transactions on or after this date (`YYYY-MM-DD`) |
| `to` | `2026-11-30` | Transactions on or before this date (`YYYY-MM-DD`) |
| `page` | `1` | Page number, starting at 1. Default 1 |
| `per_page` | `20` | Items per page. Default 20, maximum 100 |

Returns standard paginated list `{ items, page, per_page, total }`.

---

# Part 2: World Bank Indicators API (external)

We do not own or change this API. The frontend only reads from it. It is free to use and needs no key or login.

Documentation: [World Bank API basic call structures](https://datahelpdesk.worldbank.org/knowledgebase/articles/898581-api-basic-call-structures)

## Inflation request used by the frontend

```http
GET https://api.worldbank.org/v2/country/KEN/indicator/FP.CPI.TOTL.ZG?format=json&per_page=60
```

| Part | Meaning |
|---|---|
| `country/KEN` | Kenya |
| `indicator/FP.CPI.TOTL.ZG` | Inflation, consumer prices (annual %) |
| `format=json` | Ask for JSON. The default is XML |
| `per_page=60` | Return up to 60 records in one response. The default is only 50 |

Other parameters the API supports, if we need them later:

| Parameter | Example | Meaning |
|---|---|---|
| `date` | `2015:2024` | One year, or a range of years |
| `mrv` | `10` | The most recent 10 values |
| `mrnev` | `10` | The most recent 10 values that are not empty |
| `page` | `2` | Page number for large results |

## Response shape

The response is a JSON **list with two items**: information about the result, then the list of yearly records.

```json
[
  { "page": 1, "pages": 1, "per_page": 60, "total": 1 },
  [
    {
      "indicator": {
        "id": "FP.CPI.TOTL.ZG",
        "value": "Inflation, consumer prices (annual %)"
      },
      "country": { "id": "KE", "value": "Kenya" },
      "countryiso3code": "KEN",
      "date": "2023",
      "value": 0.0,
      "unit": "",
      "obs_status": "",
      "decimal": 1
    }
  ]
]
```

| Field | Type | Meaning |
|---|---|---|
| `date` | text | The year, for example `"2023"` (text, not a number) |
| `value` | number or `null` | Annual inflation in percent. `null` when no figure is published for that year |

## What the frontend must do

1. Read the records from the **second** item of the list, not from the top level.
2. **Skip records where `value` is `null`**, so the charts and the calculator never use an empty year.
3. **Sort by `date` yourself.** The API does not let us choose the order, so never rely on the order it returns.
4. Convert `date` to a number before doing any maths.
5. Show the loading indicator while waiting and the error message component if the request fails. This is an outside service that we cannot fix, so it can be slow or unavailable.
