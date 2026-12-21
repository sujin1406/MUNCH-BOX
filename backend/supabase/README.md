# Supabase setup

1. Create a Supabase project.
2. Open **SQL Editor** in the Supabase dashboard and run `migrations/202612130001_initial_schema.sql`.
3. In Project Settings, copy the project URL and a server-side secret key into your local `.env` as `SUPABASE_URL` and `SUPABASE_SECRET_KEY`.
4. Keep the secret key only in `.env` on the Node server. Do not add it to React/Vite variables or send it in chat.
5. In the project's **Database Settings → SSL Configuration**, download the database root certificate and save it as `backend/supabase/prod-ca-2021.crt`.
6. Copy a PostgreSQL connection string from the dashboard's **Connect** panel into `SUPABASE_DB_URL` in `.env` (fill in the database password), and set `SUPABASE_DB_CA=backend/supabase/prod-ca-2021.crt`. For an IPv4-only host such as Render, use **Session pooler** (port `5432`), not the direct database endpoint or transaction pooler. Percent-encode reserved characters in the password.
7. Run `npm run db:setup` to apply the migration.

The migration creates the snack catalog, stock counts, saved customer delivery details, detailed orders and order lines, and the single store availability record. It enables row-level security and keeps customer/order data inaccessible to browser roles. `place_order` validates the catalog prices and deducts stock in one database transaction.

The Node backend connects to Postgres using the database URL and verified root certificate. The React pages load catalog, store status, saved delivery details, and order history through the backend API. Checkout calls the database transaction that validates prices and stock, and the admin API persists inventory, settings, and delivery status. The in-progress cart quantity remains in browser storage until the order is submitted.

## Deploying the frontend and backend together

The Render Blueprint in `render.yaml` deploys one Node web service: it builds the React frontend and the Node server serves both the generated pages and `/api/*` routes from the same origin. Connect the repository to Render using the Blueprint, then set `SUPABASE_DB_URL`, `SUPABASE_URL`, and `SUPABASE_SECRET_KEY` in the service's environment. Keep the Supabase secret key server-side; never add it to frontend/Vite variables. The Blueprint sets `SUPABASE_DB_CA` to the certificate file already in this repository.

Render supplies `PORT`; the server must listen on `0.0.0.0` for the platform to reach it. Deploying a Render Free web service is not guaranteed to stay awake: it spins down after 15 minutes without traffic and can take about a minute to start again. Supabase Free may also pause projects after seven days of low activity. Therefore the free combination is suitable for a hobby/demo, but cannot promise uninterrupted 24/7 availability. Frequent ping workarounds do not remove those provider limits; use an always-on paid service/database plan if uninterrupted availability is required.
