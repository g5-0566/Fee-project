# Deploying QueLess on Vercel with MySQL

One Vercel project serves both parts:

- the React site (`client/`, built to `client/dist`)
- the Express API (`server/src/app.js`), run as a serverless function through `api/index.js`; `vercel.json` sends every `/api/*` request to it

Vercel does not host MySQL, so the database lives on a hosted MySQL service.

## 1. Create a hosted MySQL database

Use any MySQL-compatible host (TiDB Cloud, Aiven, Railway, PlanetScale...). Create a database and note the host, port, user, password and database name. Most hosts require TLS.

## 2. Load the tables and demo data

From the repository root, with the connection details in the environment:

```bash
cd server
npm install
DB_HOST=... DB_PORT=3306 DB_USER=... DB_PASSWORD=... DB_NAME=... DB_SSL=true npm run db:setup
```

`db:setup` runs `database/schema.sql` and then `database/seed.sql`, with no `mysql` client needed. It works on whichever database the connection points to. **Warning: `schema.sql` drops and recreates every table**, so only run it on a fresh database. Add `-- --no-seed` to skip the demo data.

You can use `DATABASE_URL=mysql://user:password@host:3306/dbname` instead of the separate `DB_*` values.

## 3. Create the Vercel project

1. Push the repository to GitHub and import it in Vercel. Keep the root directory as the repository root. `vercel.json` already sets the install command, build command and output directory.
2. Add these Environment Variables (Production, and Preview if you want it):

| Name | Value |
|---|---|
| `DB_HOST`, `DB_PORT`, `DB_USER`, `DB_PASSWORD`, `DB_NAME` | from your MySQL host (or use `DATABASE_URL` alone) |
| `DB_SSL` | `true` for hosted MySQL |
| `JWT_SECRET` | a long random string (the API refuses to start without it in production) |
| `CLIENT_URL` | not needed when the site and API share one domain |

   Do **not** set `VITE_API_URL` or `VITE_ALLOW_MOCK`. The site then calls `/api` on its own domain and shows an error if the API is down, instead of saving data in the browser.
3. Deploy.

## 4. Check it works

- Open `https://<your-app>.vercel.app/api/health`. It should return `{"status":"ok","database":"connected"}`.
- Register a customer, join a queue and pay (demo). Then in your MySQL host run:

```sql
SELECT email FROM users ORDER BY created_at DESC LIMIT 5;
SELECT reference, amount, method, status FROM payments ORDER BY paid_at DESC LIMIT 5;
```

Demo logins from `seed.sql` (password `password123`): customer `aarav@example.com`; staff `staff@abcclinic.com`.

## Local development

```bash
npm run install:all
cp server/.env.example server/.env      # fill in your local MySQL details
mysql -u root -p < database/schema.sql && mysql -u root -p < database/seed.sql
npm run dev                             # API on :5000, site on :5173
```

## Troubleshooting

- `database: not connected` on `/api/health`: check the DB_* variables, `DB_SSL`, and that your host allows connections from Vercel (some hosts have an IP allow-list; allow all for a student project).
- 500 errors on sign-in: `JWT_SECRET` is missing.
- Refreshing a page gives 404: make sure `vercel.json` is at the repository root.
- The first request after a quiet period is slower (serverless cold start).
