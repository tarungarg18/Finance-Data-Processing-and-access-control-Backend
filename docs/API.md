# API Documentation

Base URL:
```text
http://localhost:5000/api
```

## Authentication
Protected endpoints require header:
```text
Authorization: Bearer <token>
```

## Health
### GET /health
- Auth: No
- Response: `200`

## Auth
### POST /auth/bootstrap-admin
- Auth: No
- Creates first admin user
- Works only if no user exists

Body:
```json
{
  "name": "Admin User",
  "email": "admin@example.com",
  "password": "password123"
}
```

### POST /auth/login
- Auth: No

Body:
```json
{
  "email": "admin@example.com",
  "password": "password123"
}
```

### GET /auth/validate-token
- Auth: Yes
- Validates JWT token and returns current user data

## Users (Admin only)
### POST /users
- Auth: Yes
- Role: `admin`

Body:
```json
{
  "name": "Analyst User",
  "email": "analyst@example.com",
  "password": "password123",
  "role": "analyst",
  "isActive": true
}
```

### GET /users
- Auth: Yes
- Role: `admin`

Query params:
- `role`
- `isActive`
- `search` (matches `name` and `email`)
- `page`
- `limit`

### GET /users/:id
- Auth: Yes
- Role: `admin`

### PATCH /users/:id
- Auth: Yes
- Role: `admin`

Allowed fields:
- `name`
- `email`
- `password`
- `role`
- `isActive`

## Records
### POST /records
- Auth: Yes
- Role: `admin`

Body:
```json
{
  "amount": 2500,
  "type": "income",
  "category": "Salary",
  "date": "2026-03-01T00:00:00.000Z",
  "notes": "March salary"
}
```

### GET /records
- Auth: Yes
- Role: `admin`, `analyst`

Query params:
- `type`
- `category`
- `search` (matches `category` and `notes`)
- `startDate`
- `endDate`
- `minAmount`
- `maxAmount`
- `sortBy` (`date`, `amount`, `category`, `createdAt`)
- `order` (`asc`, `desc`)
- `page`
- `limit`

Validation rules:
- `startDate` and `endDate` must be valid dates
- `startDate` cannot be after `endDate`
- `minAmount` and `maxAmount` must be valid numbers
- `minAmount` cannot be greater than `maxAmount`

### GET /records/:id
- Auth: Yes
- Role: `admin`, `analyst`

### PATCH /records/:id
- Auth: Yes
- Role: `admin`

Allowed fields:
- `amount`
- `type`
- `category`
- `date`
- `notes`

### DELETE /records/:id
- Auth: Yes
- Role: `admin`

## Dashboard
### GET /dashboard/overview
- Auth: Yes
- Role: `viewer`, `analyst`, `admin`

Query params:
- `startDate`
- `endDate`

Validation rules:
- `startDate` and `endDate` must be valid dates
- `startDate` cannot be after `endDate`

Returns:
- `totalIncome`
- `totalExpenses`
- `netBalance`
- `recordCount`
- `categoryTotals`
- `recentActivity`
- `monthlyTrends`

## Common Status Codes
- `200` success
- `201` created
- `400` validation or bad input
- `401` unauthorized or invalid token
- `403` forbidden
- `404` not found
- `409` conflict
- `500` server error
