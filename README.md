# Library Management System

# Shani Finds

Shani Finds is a cosy full-stack library discovery and lending system. It combines
book discovery, a persistent reading list, JWT authentication, borrow requests,
study-space reservations, reviews and librarian administration.

## Objectives

- Help patrons discover books quickly through search, genres and availability.
- Keep a polished, responsive reading experience across desktop and mobile.
- Protect borrowing and administrative workflows with authenticated, role-aware APIs.
- Maintain accurate historical borrowing records and overdue fines.

A NestJS API using Prisma and PostgreSQL to manage library users, books, genres,
and reviews.

## Project Layout

- `api/` contains the complete NestJS application, Prisma schema and migrations,
  seed script, and API configuration.
- `docs/postman_collection.json` contains example requests for the API.

## Technologies Used

- Node.js and NestJS
- Prisma ORM
- PostgreSQL
- TypeScript

## Database Schema

The database contains these models:

- **User:** Stores library user details, including name, email, password, and role.
- **Genre:** Stores book genres, including a unique name and slug.
- **Book:** Stores title, author, ISBN, description, cover image, and copy counts.
- **Review:** Stores a user's rating and optional comment for a book. A user can
  review a given book only once.
- **BorrowRequest:** Stores patron requests, historical book details, due and
  return dates, and any overdue fine.
- **Space / Booking:** Stores study spaces and time-based bookings.

The `Role` enum defines two user roles: `PATRON` and `LIBRARIAN`.

## Schema Decisions

The `Book` model uses a `genreId` foreign key to reference the `Genre` model
instead of embedding genre information directly in each book. This avoids
repeating genre details across books and keeps updates consistent. Prisma's
`@relation` defines this relationship: `Book.genreId` stores the genre ID,
`Book.genre` exposes the related genre, and `Genre.books` exposes its books.

Modeling these relationships in Prisma felt different from a document database:
instead of embedding genre data in every book document, I define related models
and connect them with a foreign key. This avoids duplicated genre details and
lets the database enforce referential integrity.

## Setup

1. Install Node.js and create a PostgreSQL database (a hosted database works).
2. From the repository root, install and configure the API:

   ```bash
   cd api
   npm install
   cp .env.example .env
   ```

3. Edit `api/.env` with your database connection and a strong `JWT_SECRET`
   (at least 32 characters). Set a unique `LIBRARIAN_NAME`, `LIBRARIAN_EMAIL`,
   and `LIBRARIAN_PASSWORD` of at least 16 characters before seeding. The seed
   requires all three values, stores the password as a bcrypt hash, and resets
   it to the configured password on reruns.
4. Apply migrations, seed the database, and start the API. Migrations install
   three default study spaces; the seed command also keeps them up to date:

   ```bash
   npx prisma migrate deploy
   npm run prisma:seed
   npm run start:dev
   ```

   The API listens on port `3000` by default; set `PORT` to change it. In
   production set `NODE_ENV=production` and list the deployed frontend origin in
   `FRONTEND_URLS`; the API refuses to start without an allow-list.

Use `npm run prisma:studio` to browse the database.

### Frontend setup

```bash
cd client
npm install
cp .env.example .env
```

Set `VITE_API_URL=http://localhost:3000` in `client/.env`, then run:

```bash
npm run dev
```

The interface is available at `http://localhost:5173` by default.

### Google sign-in (optional)

Google sign-in stays dormant until Firebase is configured; the button is not
rendered without it and `/auth/google` answers `503`.

1. Create a Firebase project and add a **Web app** in
   **Project settings > General**. Copy the `apiKey`, `authDomain`, `projectId`
   and `appId` into `client/.env` as `VITE_FIREBASE_API_KEY`,
   `VITE_FIREBASE_AUTH_DOMAIN`, `VITE_FIREBASE_PROJECT_ID` and
   `VITE_FIREBASE_APP_ID`, then add the client origin under
   **Authentication > Settings > Authorized domains**.
2. Enable **Authentication > Sign-in method > Google** and fill in the OAuth
   consent screen.
3. In **Project settings > Service accounts**, generate a private key and set
   `FIREBASE_PROJECT_ID`, `FIREBASE_CLIENT_EMAIL` and `FIREBASE_PRIVATE_KEY` in
   `api/.env` (or the Render environment). Keep the key on one line with `\n`
   escapes; never commit it.

The API verifies the ID token with the Admin SDK, including signature, issuer,
audience, expiry and revocation, then signs in the account matching the
verified email or creates a `PATRON`. Roles come from the database, never from
the client.

## API Routes

Send `Authorization: Bearer <token>` for authenticated routes. Newly registered
accounts have the `PATRON` role. Book and genre writes require a `LIBRARIAN`;
reviews require any authenticated user. Login is limited to five attempts per
client IP per 60-second window.

| Method | Route | Access | Description |
| --- | --- | --- | --- |
| POST | `/auth/register` | Public | Register a Patron and return a JWT |
| POST | `/auth/login` | Public | Log in and return an access and refresh token (rate limited) |
| POST | `/auth/google` | Public | Exchange a Firebase ID token from Google sign-in for a token pair |
| POST | `/auth/refresh` | Public | Rotate a refresh token into a new token pair |
| POST | `/auth/logout` | Public | Revoke the refresh token for the current session |
| GET | `/users/profile` | Authenticated | Get the current user's profile |
| GET | `/books` | Public | List books; supports `genreId`, `search`, `page`, and `limit` |
| GET | `/books/:id` | Public | Get a book |
| POST | `/books` | Librarian | Create a book |
| PATCH, PUT | `/books/:id` | Librarian | Update a book |
| DELETE | `/books/:id` | Librarian | Delete a book |
| GET | `/genres` | Public | List genres |
| GET | `/genres/:id` | Public | Get a genre and its books |
| POST | `/genres` | Librarian | Create a genre |
| PATCH, PUT | `/genres/:id` | Librarian | Update a genre |
| DELETE | `/genres/:id` | Librarian | Delete a genre without books |
| GET | `/books/:bookId/reviews` | Public | List reviews for a book |
| POST | `/books/:bookId/reviews` | Authenticated | Add one 1–5 star review per user |
| POST | `/borrow-requests` | Authenticated | Request one book (`bookId`) or multiple books (`bookIds`) |
| PATCH | `/borrow-requests/:id` | Librarian | Approve, borrow, return, mark overdue, or cancel a request |
| GET | `/admin/borrow-requests` | Librarian | List borrow requests and patron details |
| GET | `/spaces` | Public | List available study spaces |
| POST | `/bookings` | Authenticated | Book a space; overlapping confirmed bookings are rejected |
| GET | `/admin/bookings` | Librarian | List bookings; optionally filter by `date` and `status` |
| PATCH | `/admin/bookings/:id` | Librarian | Confirm or cancel a booking |
| GET | `/admin/audit-logs` | Librarian | List recent privileged actions; filter by `entity`, `action`, `actorId` |

Borrow requests receive a 14-day due date when approved. Returned items are
charged 10 fine units per late day, rounded up for partial days.

## Security

- Passwords and refresh tokens are stored as hashes. Passwords use bcrypt with
  cost 12; refresh tokens use SHA-256, so a database dump does not expose a
  usable session.
- Access tokens live 15 minutes and carry `iss` and `aud` claims that are
  verified on every request. Refresh tokens live seven days, are rotated on
  each use, and are revoked by logout and by a password reset.
- Every access token is re-checked against the database, so a role change takes
  effect immediately instead of at token expiry.
- RBAC is enforced by `JwtAuthGuard` + `RolesGuard`; all book, genre, borrow
  request, booking and audit routes that mutate data require `LIBRARIAN`.
- All request bodies are validated with `class-validator` DTOs and a global
  `ValidationPipe` with `whitelist` and `forbidNonWhitelisted` enabled.
- Auth endpoints are rate limited: 5 requests per minute per IP for login,
  register and password reset, 10 for Google sign-in, 100 per minute for the
  rest of the API.
- Google sign-in trusts only what Firebase verifies: the ID token is checked
  with the Admin SDK (signature, `iss`, `aud`, expiry, revocation) and must
  carry a verified email. The account and role come from the database or from
  a new `PATRON` record, never from the request body.
- Helmet sets security headers and a Content Security Policy. In production the
  policy is strict, `NODE_ENV=production` requires an explicit CORS allow-list
  through `FRONTEND_URLS`, and Swagger is disabled.
- Unexpected errors return a generic message; stacks and database details stay
  in the server log. Logs do not contain passwords, reset links, tokens or
  full email addresses.
- Librarian actions (book, genre, borrow-request and booking changes) are
  appended to the `AuditLog` table with the actor, action, entity, IP and
  metadata, readable at `GET /admin/audit-logs`.

### Secrets

Only `.env.example` files are committed. `api/.env` and `client/.env` are
ignored by Git; keep `DATABASE_URL`, `JWT_SECRET`, `RESEND_API_KEY` and future
Firebase service-account credentials there or in the Render/Vercel environment
settings. Never commit a real `.env`, a service-account JSON key, or a
screenshot containing one.

There are no file-upload endpoints in the API: `Book.coverImage` stores a URL,
so uploaded cover images are not accepted and cannot be validated server-side.

Import [docs/postman_collection.json](./docs/postman_collection.json) into
Postman for example requests.

## Testing

```bash
cd api
npm test
npm run test:e2e
npm run build

cd ../client
npm test
npm run build
npm run lint
```

## Live URLs

- Live frontend: [https://shanifinds.vercel.app/](https://shanifinds.vercel.app/)
- Live backend: [https://library-management-system-l9y2.onrender.com](https://library-management-system-l9y2.onrender.com)

## Team information
I did this project alone without a team 