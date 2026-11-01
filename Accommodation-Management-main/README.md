# Accommodation Management

- **client** → React + Vite + TypeScript + PrimeReact + Axios + CASL
- **server** → NestJS + TypeORM + PostgreSQL + Passport (local + jwt)

## How to run

### 1. Backend

```bash
cd server
npm install
```

Open `server/.env` and set your PostgreSQL password and a JWT secret:

```
DB_PASSWORD=your_password
JWT_SECRET=any_long_text
```

Create an empty database called `accommodation_management` in pgAdmin, then start the backend:

```bash
npm run start:dev
```

`synchronize: true` creates all the tables.

### 2. Sample data

Run `server/seed.sql` one time in pgAdmin (Query Tool).
It adds the roles, permissions, master data, 3 companies and 3 users.

| Email | Password | Access |
|---|---|---|
| superadmin@example.com | Password@123 | Super Admin (all companies) |
| john@example.com | Password@123 | Admin in Sunrise Hotels, User in Green Valley Stays, Admin in Blue Ocean Resorts |
| david@example.com | Password@123 | User in Sunrise Hotels, Admin in Green Valley Stays |

### 3. Frontend

```bash
cd client
npm install
npm run dev
```

Open http://localhost:5173. Use `localhost`, not `127.0.0.1`, so the login cookie works.

---

## How it works

### Login (server/src/auth)
1. `loginpage.tsx` sends email + password to `POST /auth/login`.
2. `passportlocalstretegy.ts` finds the user and checks the password with bcrypt.
3. `auth.controller.ts` creates the JWT and saves it in an **httpOnly cookie** called `token`.
   It also returns the user and the user's companies.
4. For every other request, `jwtstretegy.ts` reads the token from the cookie.
   Then `req.user` holds the logged in user.
5. `POST /auth/logout` deletes the cookie.
6. On page refresh, `dashboard.tsx` calls `GET /auth/me` to check the user is still logged in.

### Multi company
- The `company_has_user` table holds **user + company + role**.
  So John can be Admin in one company and User in another.
- The company is selected in the navbar dropdown.
- `ability.ts` → `loadPermissions()` adds the company id to every axios request as the header `companyid`.

### Permissions
- **Tables:**
  - `page` holds the modules (Customers, Bookings...).
  - `permission` holds the actions (Create, Read, Update, Delete).
  - `role_page_permission` holds which role can do what.
- **Backend check:** every controller has `@UseGuards(AuthGuard('jwt'), PermissionGuard)`.
  `auth/permission.guard.ts` checks:
  1. the user belongs to the company in the `companyid` header
  2. the user's role in that company has the permission

  The page name comes from the URL (`/customer` → `Customers`).
  The action comes from the HTTP method (GET = Read, POST = Create, PATCH/PUT = Update,
  DELETE = Delete). Both maps are in `utils/constants.ts`.
- **Frontend:** `GET /auth/permissions` returns the role permissions.
  `updateAbility()` gives them to CASL, and `<Can I="Create" a="Customers">` hides the
  buttons and menu links.
- **Super Admin** (`users.is_super_admin = true`) can do everything in every company.

### Company data
Every query uses the selected company, so one company can not see another company's data.
For example: `find({ where: { company_id: companyid } })`.
- **Customer:** one customer can belong to many companies (`company_customer` table).
  The same email is not saved two times.
- **Booking:** the customer and the accommodation must belong to the selected company.
  `created_by` is the logged in user.

## What was changed
- **Auth added:** login, logout and me with Passport + JWT in a cookie.
- **APIs protected:** a permission guard is on all APIs. Before, every API was open, and
  `/user/reset-password` let anyone change any password, so it was removed.
- **Passwords hidden:** `GET /user` no longer returns password hashes.
- **Password moved to `.env`:** the database password is not in the code any more. Please
  change your old PostgreSQL password, because it was pushed to GitHub.
- **Database changes:**
  - `users.role_id` is now `is_super_admin`. The other roles are per company.
  - `accommodation` has `company_id`.
  - `booking` has `accommodation_id`, `room_type_id`, `payment_method_id` and `created_by`.
    `room_id` was removed.
  - `room` and `payments` were removed (they were not implemented).
  - Deleting a role no longer removes users from companies.
- **Booking:** the new Booking page and Booking API (add, edit, view, cancel, delete).
- **Dashboard:** a new Home page with totals, booking status overview and recent bookings.
- **Master data:** Booking Status was added to MasterSetting, and every item can be edited.
- **Customer:** each customer has a booking history.
- **Bugs fixed:**
  - Add Company always failed, because the Industry input used the edit handler.
  - The build failed because of `demo.tsx` (removed) and `c.id` in `User.tsx`.
  - A stray comma was shown on the page from `main.tsx`.
