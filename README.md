# Finance Data Processing and Access Control Backend

Simple backend project using Node.js, Express, MongoDB, and JWT.

## Tech Stack
- Node.js
- Express.js
- MongoDB with Mongoose
- JWT

## Project Structure
```text
src/
  app.js
  server.js
  config/
    db.js
  controllers/
    authController.js
    userController.js
    recordController.js
    summaryController.js
  middleware/
    auth.js
    validators.js
    errorHandler.js
  models/
    User.js
    FinancialRecord.js
  routes/
    authRoutes.js
    userRoutes.js
    recordRoutes.js
    summaryRoutes.js
  utils/
    common.js
docs/
  API.md
```

## How To Run
1. Install dependencies:
   ```bash
   npm install
   ```
2. Create environment file:
   ```bash
   copy .env.example .env
   ```
3. Add values in `.env`.
4. Start server:
   ```bash
   npm run dev
   ```

## Environment Variables
```env
PORT=5000
MONGODB_URI=mongodb://127.0.0.1:27017/finance_dashboard
JWT_SECRET=replace_with_a_long_random_secret
JWT_EXPIRES_IN=1d
```

## Roles
- `viewer`: dashboard summary read only
- `analyst`: records read + dashboard read
- `admin`: full access

## Notes
- JWT token validation is enforced on protected routes.
- A dedicated token check endpoint is available: `GET /api/auth/validate-token`.
- Search is supported in users and records list endpoints.
- Query input validation is applied for date and amount filters.
- API documentation is in [docs/API.md](./docs/API.md).

## Assumptions
- First admin is created using `POST /api/auth/bootstrap-admin` when no user exists.
- Finance records are global and include `createdBy` for traceability.