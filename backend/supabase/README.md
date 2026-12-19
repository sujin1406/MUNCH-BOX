# Supabase setup

1. Create a Supabase project.
2. Open **SQL Editor** in the Supabase dashboard and run `migrations/202612130001_initial_schema.sql`.
3. In Project Settings, copy the project URL and a server-side secret key into your local `.env` as `SUPABASE_URL` and `SUPABASE_SECRET_KEY`.
4. Keep the secret key only in `.env` on the Node server. Do not add it to React/Vite variables or send it in chat.
5. In the project's **Database Settings → SSL Configuration**, download the database root certificate and save it as `backend/supabase/prod-ca-2021.crt`.
6. Copy the PostgreSQL connection string from the dashboard's **Connect** panel into `SUPABASE_DB_URL` in `.env` (fill in the database password), and set `SUPABASE_DB_CA=backend/supabase/prod-ca-2021.crt`.
7. Run `npm run db:setup` to apply the migration.

The migration creates the snack catalog, stock counts, saved customer delivery details, detailed orders and order lines, and the single store availability record. It enables row-level security and keeps customer/order data inaccessible to browser roles. `place_order` validates the catalog prices and deducts stock in one database transaction.

The Node backend connects to Postgres using the database URL and verified root certificate. The React pages load catalog, store status, saved delivery details, and order history through the backend API. Checkout calls the database transaction that validates prices and stock, and the admin API persists inventory, settings, and delivery status. The in-progress cart quantity remains in browser storage until the order is submitted.
