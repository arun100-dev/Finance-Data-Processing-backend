# Finance Dashboard Backend

A backend API for a finance dashboard system with role-based access control, financial record management, and summary analytics.

---

## Tech Stack

- **Runtime**: Node.js
- **Framework**: Express.js
- **Database**: MongoDB with Mongoose
- **Auth**: JWT (jsonwebtoken + bcryptjs)
- **Validation**: Joi
- **Docs**: Swagger (OpenAPI 3.0)
- **Testing**: Jest + Supertest
- **Security**: Helmet, express-rate-limit, CORS

---

## Getting Started

### Prerequisites

- Node.js v18+
- MongoDB running locally or a MongoDB Atlas URI

### Installation

```bash
git clone <repo-url>
cd finance-dashboard-backend
npm install
cp .env.example .env
```

Edit `.env` and set your values:

```
PORT=3000
MONGODB_URI=mongodb://localhost:27017/finance_dashboard
JWT_SECRET=change_this_in_production
JWT_EXPIRES_IN=7d
NODE_ENV=development
```

### Run

```bash
npm run dev     # development (nodemon)
npm start       # production
```

### Test

```bash
npm test                # run all tests
npm run test:coverage   # with coverage report
```

---

## API Documentation

Swagger UI is available at:

```
http://localhost:3000/api-docs
```

Health check:

```
GET http://localhost:3000/health
```

---

## Project Structure

```
src/
├── app.js                    # Express app entry point
├── config/
│   ├── database.js           # MongoDB connection
│   └── swagger.js            # Swagger/OpenAPI config
├── controllers/              # Request handlers (thin layer)
│   ├── auth.controller.js
│   ├── user.controller.js
│   ├── transaction.controller.js
│   └── dashboard.controller.js
├── middleware/
│   ├── auth.js               # JWT authentication + role authorization
│   └── validate.js           # Joi schema validation
├── models/
│   ├── User.js               # User schema with role and status
│   └── Transaction.js        # Transaction schema with soft delete
├── routes/
│   ├── auth.routes.js
│   ├── user.routes.js
│   ├── transaction.routes.js
│   └── dashboard.routes.js
├── services/                 # Business logic layer
│   ├── auth.service.js
│   ├── user.service.js
│   ├── transaction.service.js
│   └── dashboard.service.js
└── utils/
    ├── response.js           # Consistent response helpers
    └── token.js              # JWT generation
tests/
├── setup.js                  # DB helpers for tests
├── auth.test.js
├── transaction.test.js
└── dashboard.test.js
```

---

## Roles and Permissions

| Action                        | Viewer | Analyst | Admin |
|-------------------------------|--------|---------|-------|
| View transactions             | ✅     | ✅      | ✅    |
| Create / update / delete      | ❌     | ❌      | ✅    |
| Restore soft-deleted records  | ❌     | ❌      | ✅    |
| View dashboard summary        | ❌     | ✅      | ✅    |
| View monthly/weekly trends    | ❌     | ✅      | ✅    |
| Manage users                  | ❌     | ❌      | ✅    |

---

## API Reference

### Auth

| Method | Endpoint          | Access | Description            |
|--------|-------------------|--------|------------------------|
| POST   | /api/auth/register | Public | Register new user      |
| POST   | /api/auth/login    | Public | Login and get token    |
| GET    | /api/auth/me       | Any    | Get current user       |

### Users

| Method | Endpoint        | Access | Description     |
|--------|-----------------|--------|-----------------|
| GET    | /api/users       | Admin  | List all users  |
| GET    | /api/users/:id   | Admin  | Get user by ID  |
| PATCH  | /api/users/:id   | Admin  | Update user     |
| DELETE | /api/users/:id   | Admin  | Delete user     |

### Transactions

| Method | Endpoint                      | Access          | Description              |
|--------|-------------------------------|-----------------|--------------------------|
| GET    | /api/transactions              | All roles       | List with filters + page |
| GET    | /api/transactions/:id          | All roles       | Get by ID                |
| POST   | /api/transactions              | Admin           | Create transaction       |
| PATCH  | /api/transactions/:id          | Admin           | Update transaction       |
| DELETE | /api/transactions/:id          | Admin           | Soft delete              |
| PATCH  | /api/transactions/:id/restore  | Admin           | Restore soft-deleted     |

**Query filters for GET /api/transactions:**

| Param      | Type   | Description                         |
|------------|--------|-------------------------------------|
| type       | string | `income` or `expense`               |
| category   | string | e.g. `salary`, `rent`, `groceries`  |
| startDate  | date   | ISO 8601 date string                |
| endDate    | date   | ISO 8601 date string                |
| search     | string | Fuzzy search on notes field         |
| sortBy     | string | `date`, `amount`, or `createdAt`    |
| order      | string | `asc` or `desc`                     |
| page       | number | Page number (default: 1)            |
| limit      | number | Items per page (default: 10, max: 100) |

### Dashboard

| Method | Endpoint                        | Access          | Description              |
|--------|---------------------------------|-----------------|--------------------------|
| GET    | /api/dashboard/summary          | Analyst, Admin  | Income, expenses, balance, category breakdown, recent activity |
| GET    | /api/dashboard/trends/monthly   | Analyst, Admin  | Month-by-month breakdown for a year |
| GET    | /api/dashboard/trends/weekly    | Analyst, Admin  | Last 7 days daily activity |

---

## Example Requests

### Register

```bash
curl -X POST http://localhost:3000/api/auth/register \
  -H "Content-Type: application/json" \
  -d '{"name": "Arun Sharma", "email": "arun@example.com", "password": "secret123", "role": "admin"}'
```

### Create Transaction

```bash
curl -X POST http://localhost:3000/api/transactions \
  -H "Authorization: Bearer <token>" \
  -H "Content-Type: application/json" \
  -d '{"amount": 50000, "type": "income", "category": "salary", "date": "2026-04-01", "notes": "April salary"}'
```

### Dashboard Summary

```bash
curl http://localhost:3000/api/dashboard/summary \
  -H "Authorization: Bearer <token>"
```

---

## Design Decisions

**Layered architecture (routes → controllers → services → models):** Controllers stay thin and only handle HTTP concerns. All business logic lives in service files. This makes the code easier to test and change independently.

**Soft delete on transactions:** Financial records should never be permanently destroyed. Soft delete preserves the audit trail while hiding deleted records from normal queries. A Mongoose query middleware automatically filters out deleted documents unless `includeDeleted` is explicitly set.

**Role enforcement at the route level:** Authorization is a middleware, so it runs before any business logic executes. There is no chance of a controller accidentally serving data to an unauthorized role.

**MongoDB aggregation for dashboard:** The summary and trend endpoints use the aggregation pipeline to compute totals server-side in a single round-trip rather than pulling all records into Node and summing them.

**Joi for validation:** Validation schemas are defined once in a central file and reused across routes. Error messages list every failing field at once (abortEarly: false) which is friendlier for API consumers.

**Rate limiting at the API level:** 100 requests per 15 minutes per IP is applied to all `/api/*` routes to prevent abuse without blocking normal usage.

---

## Assumptions

- The first admin user can be created via the register endpoint with `role: "admin"`. In production this would be seeded or protected.
- Transactions are visible to all authenticated roles but can only be created/modified by admins.
- Soft-deleted transactions are fully invisible to viewers and analysts and only restorable by admins.
- The `notes` field supports free-text search using a case-insensitive regex. For large datasets this would be replaced with a MongoDB text index.

---

## Optional Enhancements Included

- JWT Authentication with bcrypt password hashing
- Pagination on all list endpoints
- Soft delete with restore capability
- Swagger UI at `/api-docs`
- Jest + Supertest integration tests covering auth, transactions, and dashboard
- Rate limiting via express-rate-limit
- Helmet for security headers
