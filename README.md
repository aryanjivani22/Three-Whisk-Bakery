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

## Security

Never commit real `.env` files or production secrets. Configure a unique JWT secret and strong administrator credentials before deploying.
