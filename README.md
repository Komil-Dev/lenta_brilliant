# Lenta Brilliant

Premium graduation ribbons e-commerce site. React + Vite + Tailwind frontend, Express API, **PostgreSQL** database.

```
Admin panel ─┐
             ├─► Express API ─► PostgreSQL ◄─ images: Cloudinary (optional) or PostgreSQL
Public site ─┘
```
Both the public site and the admin panel use the same API/database, so changes made in `/admin` appear on the public site immediately (no rebuild).

## API (unchanged frontend contract)
| Purpose | Route | Access |
|---|---|---|
| List / read | `GET /api/entities/:entity` (`Product`, `Category`, `PortfolioItem`, `Testimonial`, `TrustedInstitution`, `SiteSettings`) | public (products: only `is_active`) |
| Orders / messages list | `GET /api/entities/Order`, `GET /api/entities/ContactMessage` | admin |
| Create / update / delete | `POST/PUT/DELETE /api/entities/:entity[/:id]` | admin |
| Upload image | `POST /api/upload` (JPG/PNG/WEBP/GIF, max 5 MB) | admin |
| Place order / contact | `POST /api/orders`, `POST /api/messages` | public, rate limited |
| Auth | `POST /api/auth/login`, `POST /api/auth/logout`, `GET /api/auth/me` | — |
| Health | `GET /api/health` | public |
| Order tracking | `GET /api/orders/track?number=&phone=` | public, needs BOTH order number and phone; 20 tries / 15 min per IP; returns no contact details |

Product CRUD equals `/api/entities/Product` (the project's existing convention; no duplicate `/api/products` routes were added).

## Environment variables
See `.env.example`. Required: `DATABASE_URL`, `SESSION_SECRET` (≥32 chars, required in production), `NODE_ENV`.
Optional: `TELEGRAM_BOT_TOKEN`, `TELEGRAM_ADMIN_CHAT_ID`, `CLOUDINARY_CLOUD_NAME/API_KEY/API_SECRET`, `DATABASE_SSL`, `ALLOWED_ORIGINS`.
Never commit `.env`. None of these reach the browser bundle.

## Local development
```bash
docker compose up -d                 # local PostgreSQL (or use any Postgres)
cp .env.example .env                 # set SESSION_SECRET; default DATABASE_URL matches docker-compose below
#   DATABASE_URL=postgres://lenta:lenta@localhost:5432/lenta_brilliant
npm install
npm run db:import                    # loads server/db.json (safe to repeat)
ADMIN_EMAIL=you@example.com npm run admin:create
npm run dev                          # site: http://localhost:5173  API: http://localhost:3001
npm test
```

## Deploy on Render (exact steps)
1. Push the project to a private GitHub repository (`.env` is git-ignored).
2. Render → **New → PostgreSQL**. Same region as the web service. Copy the **Internal Database URL** and the **External Database URL**.
3. Render → **New → Web Service** → select the repo.
   - Runtime: **Node**
   - Build Command: `npm install --include=dev && npm run build`  *(Vite is a devDependency; plain `npm install` skips it when `NODE_ENV=production`.)*
   - Start Command: `npm start`
   - Instance type: Starter
   - Health Check Path: `/api/health`
4. Environment variables on the web service:
   `NODE_ENV=production`, `NODE_VERSION=22`, `DATABASE_URL=<Internal Database URL>`, `SESSION_SECRET=<random ≥32 chars>`,
   and optionally `TELEGRAM_BOT_TOKEN`, `TELEGRAM_ADMIN_CHAT_ID`, `CLOUDINARY_*`.
5. Deploy. On start the app creates missing tables (`CREATE TABLE IF NOT EXISTS`, tracked in `schema_migrations`). If the products table is empty, it imports the bundled catalog once; it never overwrites existing catalog rows.
6. **Migrate the existing 20 products and other data (once).** From your computer (needs the External URL; check the database's access/IP rules):
   ```bash
   npm install
   DATABASE_URL="<External Database URL>" NODE_ENV=production npm run db:import
   ```
   (Or run `npm run db:import` in Render's Shell if your plan offers it.) The importer inserts only rows whose `id` is missing and skips the rest, so running it twice creates no duplicates. Product IDs (`PRD-001`…), image paths and color→image mappings are kept. Use `-- --update --yes` only if you deliberately want to overwrite existing rows.
7. **Create the first administrator (once):**
   ```bash
   DATABASE_URL="<External Database URL>" ADMIN_EMAIL=you@example.com npm run admin:create
   ```
   You are asked for the password (hidden, min 12 chars). There is no default or hard-coded password. Change it later with `... npm run admin:create -- --reset` (this signs out existing sessions).
8. Open `https://<your-service>.onrender.com/admin` and log in. There is no built-in/default admin login or password. The email is the `ADMIN_EMAIL` used in step 7; the password is the one you entered at the hidden prompt. If you don't know it, reset it with `DATABASE_URL=... ADMIN_EMAIL=you@example.com npm run admin:create -- --reset` and enter a new password.

## Images
Bundled images in `/images` are served as before. Admin uploads are validated (real file signature, JPG/PNG/WEBP/GIF, ≤5 MB; SVG is refused) and stored **persistently**:
- with `CLOUDINARY_*` set → uploaded to Cloudinary, the HTTPS URL is saved in PostgreSQL;
- otherwise → stored in the PostgreSQL `uploads` table and served from `/uploads/<id>` (no extra paid service; uses database storage).
Nothing is written to the instance's disk.

## Backup and restore
- Data export (JSON, same format as `server/db.json`): `DATABASE_URL=... npm run db:backup` → `backups/backup-*.json`. It does **not** contain admin password hashes or images stored in the `uploads` table.
- Full backup: `pg_dump "$DATABASE_URL" -Fc -f lenta.dump`; restore: `pg_restore --clean --no-owner -d "$TARGET_URL" lenta.dump` (restoring into production overwrites data: back up first).
- Restore JSON data: `DATABASE_URL=... NODE_ENV=production npm run db:import -- backups/<file>.json --update --yes` (inserts missing rows and overwrites matching ids; it does not delete extra rows).
- Whether Render's managed backups/point-in-time recovery are included depends on the database plan: check the current plan page.

## Costs (check before buying; prices change)
Prices found while preparing this project (August–September 2026 sources, not verified on render.com directly):
- Render web service **Starter: $7/month** (512 MB, 0.5 CPU, no spin-down). This does **not** include a database.
- Render PostgreSQL is a **separate paid service**. Sources disagree on the entry plan (≈$6–10/month). A free Postgres exists but **expires after 30 days**, so do not use it for production.
- Render also has workspace plans (the Hobby workspace is $0 plus compute); verify at https://render.com/pricing.
- Images: default storage is inside PostgreSQL (counts against the database size). Cloudinary has a free tier; check https://cloudinary.com/pricing for current limits.

## Security notes
Passwords: scrypt. Sessions: signed, HttpOnly, SameSite=Lax, Secure in production, 7 days; revoked when the admin's password changes or the admin row is removed. Login: 5 attempts / 15 min per IP+email, 30 / 15 min per IP. All writes and order/message reads require the session; mutating requests from other origins are rejected. Order prices are always read from the database. Orders are saved before the Telegram notification is attempted; a Telegram failure is logged (without secrets) and the order remains.

## Tests
`npm test` runs unit tests (validation, DB round-trip mapping of every record in `server/db.json`, hashing, sessions, rate limiting, image sniffing, image path existence). Integration tests against a real PostgreSQL are not included.

## Storefront features (v31)
- **Hero:** curved rail with real products hanging as ribbons; the set changes every 5 seconds (pauses on hover, dots to jump), 3D tilt on hover, click opens quick view.
- **Cart:** slide-in drawer, saved in the browser (kept in sync across tabs), colour change per line (merges duplicates), quantity limits, undo after removing, live re-pricing from the catalogue, "unavailable" flag for products taken off sale (checkout is blocked until removed), suggestions, clear cart.
- **Checkout:** inline validation, optional "remember my details", success screen with copyable order number.
- **Pages:** `/products/:id` (product page), `/wishlist`, `/track` (order status timeline).
- Prices are always re-read from the database on the server, whatever the browser sends.
