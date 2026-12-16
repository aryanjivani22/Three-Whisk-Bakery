# Three Whisk Bakery

A complete JavaScript MERN monorepo containing a responsive React/Vite storefront and an Express/MongoDB API.

## Requirements

- Node.js 20.19+ or 22.12+
- npm
- MongoDB local or hosted

## Setup

1. Install dependencies: `npm run install:all`
2. Copy `backend/.env.example` to `backend/.env` and configure MongoDB, JWT, and optional Cloudinary settings.
3. Copy `frontend/.env.example` to `frontend/.env` if the API URL differs.
4. Run the complete project with `npm run dev`.
5. Open `http://localhost:5173` for the storefront.

The API runs at `http://localhost:5000/api`.

## Main pages

- `/` — bakery storefront landing page
- `/shop` — product catalog and search
- `/categories` — bakery categories
- `/about` — bakery story
- `/contact` — contact page
- `/cart` — shopping cart
- `/login` — customer sign-in
- `/account` — protected customer account
- `/admin/login` — administrator sign-in
- `/admin` — protected administrator dashboard
- `/admin/categories`, `/admin/products`, `/admin/orders`, `/admin/staff`, `/admin/settings` — protected admin workspace sections

## Staff administration

Set `ADMIN_NAME`, `ADMIN_EMAIL`, and a unique `ADMIN_PASSWORD` of at least 12 characters in `backend/.env`, then provision the first staff administrator with `npm --prefix backend run seed:admin`. The script stores a bcrypt hash in the separate `Staff` collection and will not overwrite an existing staff account.

Staff sign-in is handled by `POST /api/staff-auth/login`. It creates an eight-hour, HttpOnly, SameSite=Strict cookie; the JWT secret remains on the backend. `GET /api/staff-auth/me` validates the session, and `POST /api/staff-auth/logout` invalidates it server-side. Staff login attempts are rate limited. Protected product-management API operations accept the staff cookie (or an existing administrator bearer token).

Category management is available at `/admin/categories`. The authenticated `/api/categories` endpoints support create, read, update, and delete; list requests accept `page`, `limit` (maximum 100), and `search` query parameters. Category names and slugs are unique.

Product management is available at `/admin/products`. Admin listing uses `GET /api/products/admin`; product create and update accept multipart forms with up to five JPG, PNG, or WebP images (5 MB each). Configure the three Cloudinary environment variables in `backend/.env` to enable remote image uploads and deletion. The admin API keeps Cloudinary credentials on the backend.

## Security

Never commit real `.env` files or production secrets. Configure a unique JWT secret and strong administrator credentials before deploying.
