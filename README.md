# Project Name and Description

WedPlan is a wedding planning platform for discovering wedding services and requesting bookings from vendors.

## Important Features

- Browse, search, filter, and sort approved wedding services.
- Customer booking requests and role-based dashboards for customers, vendors, and admins.
- Vendor subscriptions with premium access activated after a verified Stripe webhook.
- Premium costs 9.99 USD per month in Stripe test mode.

## Technology Stack

Next.js, TypeScript, React, ShadCN-based UI, Motion, Better Auth, Sonner, and ImgBB-backed uploads through the server.

## Installation Instructions

1. Install Node.js and npm.
2. Run `npm install` in this repository.
3. Copy `.env.example` to `.env.local`.
4. Set `NEXT_PUBLIC_API_URL` to the deployed API URL or the local server URL.

## How to Run the Project Locally

1. Start the server repository and make sure its health endpoint is available at `http://127.0.0.1:5000/api/health`.
2. Set `NEXT_PUBLIC_API_URL` in `.env.local` to `http://127.0.0.1:5000`.
3. Run `npm run dev`.
4. Open `http://127.0.0.1:3000`.

## Live Website Link

`https://REPLACE_WITH_LIVE_SITE_URL`

## Client and Server Repository Links

- Client: `https://github.com/REPLACE_WITH_USERNAME/wedplan-client`
- Server: `https://github.com/REPLACE_WITH_USERNAME/wedplan-server`
