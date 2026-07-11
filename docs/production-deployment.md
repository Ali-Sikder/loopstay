# Loomstay production deployment

This release targets Vercel, Neon PostgreSQL, and Vercel Blob. Do not use the
old SQLite database or local upload directory in production.

## 1. Create the database

1. Create a Neon project in an Australian region when available.
2. Copy the pooled connection string to `DATABASE_URL`.
3. Copy the direct connection string to `DIRECT_URL`.
4. Keep both credentials in the hosting provider's encrypted environment
   variables. Never commit them to GitHub.

The PostgreSQL baseline is in
`prisma/migrations/20260711000000_production_postgres`. The former SQLite
migrations are preserved in `prisma/migrations-sqlite` for reference only.

Apply and seed a new environment:

```bash
npm ci
npm run db:deploy
npm run db:seed
```

Change every seeded password before onboarding a real hotel. Demo data must not
be loaded into a live customer database.

## 2. Configure Vercel

Import the GitHub repository into Vercel and configure these variables for the
Production environment:

- `DATABASE_URL`
- `DIRECT_URL`
- `SESSION_SECRET` — at least 32 random characters
- `BLOB_READ_WRITE_TOKEN`
- `NEXT_PUBLIC_APP_URL` — the final HTTPS origin

Generate the session secret with:

```bash
openssl rand -base64 48
```

Use `npm run build` as the build command. Run `npm run db:deploy` as a controlled
release step before sending traffic to a schema-changing deployment.

## 3. Configure uploads

Create a Vercel Blob store and connect it to the Vercel project. In production,
Loomstay refuses to store uploads on the server's temporary filesystem. Local
development continues to use `public/uploads` when no Blob token is present.

## 4. Verify a release

Before opening the hotel to users:

```bash
npm run lint
npm run typecheck
npm run build
npm audit --omit=dev --audit-level=high
```

Then verify:

- `GET /api/health` returns HTTP 200 and `database: connected`.
- Guest login works for an active stay and expires at checkout.
- Five failed login attempts trigger HTTP 429 throttling.
- Hotel staff cannot view another hotel's data.
- Hotel staff cannot access `/platform`.
- Platform users cannot use a hotel staff session.
- A logo upload returns a Vercel Blob URL and survives a redeployment.

## 5. Monitoring and recovery

- Configure an external uptime check for `/api/health` every five minutes.
- Alert on HTTP 5xx errors and failed deployments.
- Enable Neon point-in-time recovery or scheduled backups before onboarding the
  first paying hotel.
- Test restoring a backup into a separate database before launch.
- Keep production, staging, and development databases separate.

## 6. Launch controls

Before accepting real guest data, add approved Privacy Policy and Terms pages,
document retention/deletion rules, enable staff password reset and multi-factor
authentication for Loomstay platform administrators, and complete an Australian
Privacy Act review. Stripe subscription billing and self-service onboarding are
planned as the next SaaS milestone; the existing invoice records are manual.
