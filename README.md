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

   The API listens on port `3000` by default; set `PORT` to change it.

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

## API Routes

Send `Authorization: Bearer <token>` for authenticated routes. Newly registered
accounts have the `PATRON` role. Book and genre writes require a `LIBRARIAN`;
reviews require any authenticated user. Login is limited to five attempts per
client IP per 60-second window.

| Method | Route | Access | Description |
| --- | --- | --- | --- |
| POST | `/auth/register` | Public | Register a Patron and return a JWT |
| POST | `/auth/login` | Public | Log in and return a JWT (rate limited) |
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

Borrow requests receive a 14-day due date when approved. Returned items are
charged 10 fine units per late day, rounded up for partial days.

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

## Screenshots

Production screenshots should be placed in `docs/screenshots/` and linked here
before submission:

- Home/discovery page
- Book detail and review workflow
- Borrow request workflow
- Study-space booking workflow
- Librarian administration console

## Live URLs

- Live frontend: [https://shanifinds.vercel.app/](https://shanifinds.vercel.app/)
- Live backend: [https://library-management-system-l9y2.onrender.com](https://library-management-system-l9y2.onrender.com)

## Team information

Team member names and assigned work are tracked in
[CONTRIBUTIONS.md](./CONTRIBUTIONS.md). No team details have been fabricated.