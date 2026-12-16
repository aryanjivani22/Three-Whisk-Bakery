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

Staff sign-in is handled by `POST /api/staff-auth/login`. It creates an eight-hour, HttpOnly, SameSite=Strict cookie; the JWT secret remains on the backend. `GET /api/staff-auth/me` validates the session, and `POST /api/staff-auth/logout` invalidates it server-side. Staff login attempts are rate limited.

The admin-only `/admin/staff` page can list staff accounts, create Manager or Staff accounts, and activate or deactivate them. Passwords require at least 12 characters and are stored as bcrypt hashes. Deactivation revokes the staff member's existing sessions; administrator accounts cannot be changed from this page. `/api/staff` exposes the protected list/create operations and `PATCH /api/staff/:id/status` changes account access.

Roles are enforced by both the admin UI and API: Admin has full access; Manager can manage products and categories; Staff can access only the dashboard. `/admin/settings` saves store contact email, phone, and address to MongoDB. `GET /api/settings` exposes those public contact details to the storefront footer; updating them with `PUT /api/settings` requires an administrator session.

Category management is available at `/admin/categories`. The authenticated `/api/categories` endpoints support create, read, update, and delete; list requests accept `page`, `limit` (maximum 100), and `search` query parameters. Category names and slugs are unique.

Product management is available at `/admin/products`. Admin listing uses `GET /api/products/admin`; product create and update accept multipart forms with up to five JPG, PNG, or WebP images (5 MB each). Configure the three Cloudinary environment variables in `backend/.env` to enable remote image uploads and deletion. The admin API keeps Cloudinary credentials on the backend.

## Security

Never commit real `.env` files or production secrets. Configure a unique JWT secret and strong administrator credentials before deploying.

## Quality assurance

The latest local production-build Lighthouse mobile run used Lighthouse 12.8.2 with simulated network throttling (150 ms RTT, 1,638.4 Kbps, and 4x CPU slowdown):

| Category | Score |
| --- | ---: |
| Performance | 97 |
| Accessibility | 100 |
| Best Practices | 100 |
| SEO | 100 |

Measured metrics were FCP 1.36 s, LCP 2.63 s, TBT 26 ms, and CLS 0. The HTML and JSON reports are in [`qa/lighthouse-mobile.report.html`](./qa/lighthouse-mobile.report.html) and [`qa/lighthouse-mobile.report.json`](./qa/lighthouse-mobile.report.json). This is a local Lighthouse lab run, not field data; LCP remains slightly above the 2.5 s Core Web Vitals target.

QA also covered storefront and admin layouts at 320, 375, 768, 1024, and 1440 CSS pixels; mobile navigation, category modal, admin sidebar/profile/logout; all 20 backend tests; live staff login/logout, role restrictions, account activation/session revocation, settings persistence, and unauthorized-request checks; and live MongoDB category/product create, read, update, delete, duplicate rejection, search, and pagination. The production frontend build passed. MongoDB health reported `connected`; explain plans used the new date/category/status listing indexes and the unique staff email index. Product/category substring searches still rely on case-insensitive regular expressions, so their search predicates are not selectively index-backed at large catalog sizes.

### Remaining production work

- Cloudinary is not configured in this environment. The API safely rejects image uploads when it is unavailable, but successful remote upload/update/deletion could not be verified.
- The customer JWT is stored in browser `localStorage`; move customer sessions to an HttpOnly cookie before storing real customer accounts.
- The provisioned administrator password was user-selected and is weak. Rotate it to a unique, randomly generated password before deployment.
- Order management is still a workspace placeholder.
- The current environment runs Node 20.15.1, below this repository's declared Node 20.19+ minimum. Use a supported Node version for deployment and release validation.
