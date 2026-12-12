# Shani Finds — Full-Stack Library Management System

**UN SDG 4 — Quality Education • PLP Academy Full-Stack Web Development Capstone**

## 1. Project Overview & UN SDG 4 Alignment

**Application Name:** Shani Finds — Library Management System  
**UN SDG Alignment:** UN Sustainable Development Goal 4 — Quality Education

Many learners need reliable, equitable access to books and quiet study spaces.
Shani Finds is an individual full-stack library platform that combines digital
book discovery with practical library services. Patrons can search the catalog,
view book details, maintain a persistent reading stack, submit borrowing
requests, reserve study spaces, submit reviews and read authorized digital
books. Librarians can sign in to manage library resources and review
administrative workflows.

The project supports inclusive access to learning resources and independent
study, directly contributing to SDG 4: Quality Education.

## 2. Repository & Live Deployed Links

- **GitHub Repository:** https://github.com/shwarnie/library-management-system
- **Live Frontend (Vercel):** https://shanifinds.vercel.app/
- **Live Backend API (Render):** https://library-management-system-l9y2.onrender.com
- **API Documentation:** https://library-management-system-l9y2.onrender.com/api/docs
- [Deployment Guide](./DEPLOYMENT.md)
- [Individual Contribution Log](./CONTRIBUTIONS.md)
- [Postman Collection](./docs/postman_collection.json)

Demo accounts must be created according to the deployment environment. A patron
can register through the live frontend. Librarian access uses the configured
seeded librarian account and deployment credentials, which remain private.

## 3. Tech Stack & System Architecture

| Layer | Technologies and implementation |
| --- | --- |
| Frontend (`client/`) | React 19, Vite, React Router, custom responsive CSS, mobile-first layouts and Vercel SPA routing |
| Backend (`api/`) | NestJS 11, Node.js, TypeScript, Prisma ORM, JWT authentication, role-based guards and request validation |
| Database | PostgreSQL with normalized models for users, genres, books, reviews, borrow requests, spaces and bookings |
| Authentication | JWT access/refresh tokens, bcrypt password hashing, refresh-token rotation and protected role-aware routes |
| Testing | Vitest unit and end-to-end testing, Supertest, and Vitest/jsdom frontend testing |
| Deployment | React frontend hosted on Vercel and NestJS API hosted on Render |

```text
React/Vite frontend
        |
        | REST API
        v
NestJS/Node.js backend
        |
        | Prisma ORM
        v
PostgreSQL database
```

The frontend manages presentation and browser state. The backend validates
requests, protects resources, enforces librarian and patron roles, and performs
data operations through Prisma.

## 4. Core & Advanced Features

- **Public Catalog & Discovery:** Search, genre filtering, book availability,
  individual book views and authorized digital reading.
- **Authentication & RBAC:** Patron registration and login, protected resources,
  JWT access/refresh tokens, password reset and librarian authorization.
- **Personal Reading Stack:** A browser-persistent reading collection for
  saving books to revisit later.
- **Borrowing Lifecycle:** Patrons submit one or multiple borrowing requests,
  and librarians approve, reject, mark overdue or process returns.
- **Study-Space Reservations:** Patrons select a study space, date and time;
  the API validates booking information and rejects overlapping reservations.
- **Advanced Reviews & Ratings:** Authenticated patrons can view, create and
  manage reviews while the system presents book ratings and review records.
- **Librarian Administration:** Librarian interfaces support administrative
  operations, protected API access and audit logging.
- **Deployment Security:** Environment secrets, production CORS rules, Helmet
  headers, rate limits and request validation protect the deployed application.

## 5. Testing Summary

The repository uses Vitest for backend unit tests and end-to-end tests, and
Vitest with jsdom for frontend component tests.

| Test category | Verified result |
| --- | --- |
| Backend unit tests | 12 test files passed, 58 tests passed |
| Backend end-to-end tests | 1 test file passed, 14 tests passed |
| Frontend tests | 12 test files passed, 41 tests passed |
| Backend build | `nest build` completed successfully |
| Frontend production build | Vite build succeeded; 108 modules transformed |
| Frontend lint | Completed with 2 React warnings and 0 errors |

Backend tests cover authentication, role handling, borrowing calculations,
state transitions, bookings, reviews and supporting services. End-to-end tests
verify API HTTP behavior and role-based access. Frontend tests cover application
components and user flows.

**Backend unit test evidence**

![Backend unit test evidence](./docs/screenshots/16-backend-unit-tests.png)

**Frontend test evidence**

![Frontend test evidence](./docs/screenshots/17-frontend-tests.png)

**Frontend lint evidence**

![Frontend lint evidence](./docs/screenshots/18-frontend-lint.png)

![Additional frontend lint evidence](./docs/screenshots/19-frontend-lint-results.png)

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

## 6. Local Setup & Application Screenshots

### Backend setup

```bash
cd api
npm install
cp .env.example .env
npx prisma migrate deploy
npm run prisma:seed
npm run start:dev
```

Set `DATABASE_URL`, `JWT_SECRET`, `APP_URL`, `FRONTEND_URLS`,
`LIBRARIAN_NAME`, `LIBRARIAN_EMAIL` and `LIBRARIAN_PASSWORD` in `api/.env`.
Never commit real secrets.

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

The frontend is available at `http://localhost:5173`.

### Visual walkthrough

**Homepage**

![Shani Finds homepage](./docs/screenshots/01-homepage.png)

**Book discovery and catalogue**

![Book discovery catalogue](./docs/screenshots/02-book-discovery.png)

**Featured books**

![Featured books](./docs/screenshots/03-featured-books.png)

**Book details**

![Full book details](./docs/screenshots/04-book-details.png)

**Personal reading stack**

![Personal reading stack](./docs/screenshots/05-reading-stack.png)

**Borrow request**

![Borrow request](./docs/screenshots/06-borrow-request.png)

**Borrow request management**

![Borrow requests](./docs/screenshots/07-borrow-requests.png)

**Study-space booking**

![Study-space booking](./docs/screenshots/08-study-space-booking.png)

**Patron sign-in**

![Patron sign-in](./docs/screenshots/09-sign-in.png)

**Librarian sign-in**

![Librarian sign-in](./docs/screenshots/10-librarian-sign-in.png)

**Librarian administration**

![Librarian administration](./docs/screenshots/11-librarian-administration.png)

**API documentation**

![API endpoints](./docs/screenshots/12-api-endpoints.png)

**Authentication and borrowing API**

![Authentication and borrowing endpoints](./docs/screenshots/13-api-auth-borrowing.png)

**Database models**

![Database models](./docs/screenshots/14-database-models.png)

**Stored database records**

![Stored database books](./docs/screenshots/15-stored-books.png)

## 7. Individual Contribution

**Mary Sharnice Otieno** — Individual Full-Stack Developer

- Planned and designed the Shani Finds platform.
- Built the React 19 and Vite frontend, responsive interface and application
  navigation.
- Built the NestJS REST API, JWT authentication and librarian role checks.
- Designed the Prisma and PostgreSQL data model and database migrations.
- Implemented books, genres, reading lists, borrowing, bookings, reviews,
  password reset and audit functionality.
- Added backend unit and end-to-end tests and frontend tests.
- Produced API documentation, deployment configuration and project
  documentation.
- Deployed the frontend to Vercel and the backend to Render.

See [CONTRIBUTIONS.md](./CONTRIBUTIONS.md) for the complete contribution log.
