# Deployment Guide

## Current live deployment

- Frontend: [https://shanifinds.vercel.app/](https://shanifinds.vercel.app/)
- Backend: [https://library-management-system-l9y2.onrender.com](https://library-management-system-l9y2.onrender.com)

## Backend

1. Provision a PostgreSQL database.
2. Deploy `api/` to your Node.js host.
3. Set `DATABASE_URL`, `JWT_SECRET`, `PORT`, `APP_URL`, and `FRONTEND_URLS`.
4. For password resets, set `RESEND_API_KEY` and `MAIL_FROM` when email delivery is required.
5. Run:

   ```bash
   cd api
   npm ci
   npx prisma generate
   npx prisma migrate deploy
   npm run prisma:seed
   npm run build
   npm run start:prod
   ```

`FRONTEND_URLS` is a comma-separated CORS allowlist. `APP_URL` is used for password-reset links and as a fallback CORS origin.

## Frontend

1. Deploy `client/` to Vercel with `client/` as the project root and `dist` as the output directory.
2. Set `VITE_API_URL` to the public backend URL.
3. Run:

   ```bash
   cd client
   npm ci
   npm run build
   ```

4. Publish `dist/`. `client/vercel.json` rewrites direct frontend route requests
   (including `/admin/login` and `/admin/login/dashboard`) to the SPA entry
   point on Vercel. The included `public/_redirects` supports Netlify-style
   routing on Netlify.

## Verification

- Confirm `npx prisma migrate status` reports all migrations applied.
- Check public book, genre and space endpoints.
- Register and log in with separate patron and librarian accounts.
- Confirm unauthenticated and non-librarian protected requests receive `401` or `403`.
- Confirm overlapping bookings receive `409`.
- Submit a review and verify the average rating endpoint.
- Run:

  ```bash
  cd api && npm test && npm run build
  cd ../client && npm test && npm run build
  ```

Keep deployment credentials in the hosting provider's environment settings,
not in repository files.
## Issues resolved
### api/
- Render could not start from the expected build output. Corrected the build and start commands to point at the built entry file.
- Configured the Prisma connection and migrations for PostgreSQL.
