# Sri Raja Super Mart

Client-side grocery storefront for **Sri Raja Super Mart** — browse products, manage a cart, check out with demo payment options, and track a simulated delivery. Built with React, TypeScript, Vite, Tailwind CSS, and React Router. Deployed on Firebase Hosting.

**Live:** [srirajasupermart.com](https://srirajasupermart.com) · [sri-raja-super-mart.web.app](https://sri-raja-super-mart.web.app)

## Project scope

This is a **frontend-only SPA**. Auth, cart, order session, and shipping progress are persisted in the browser (`localStorage` / session helpers). There is no backend API, real payment gateway, or server-side inventory yet.

| In scope | Out of scope (for now) |
|----------|-------------------------|
| Product catalog & search | Real payments / UPI settlement |
| Cart & checkout UI flow | Backend auth, orders, inventory |
| Demo COD + UPI deep links | Admin / CMS |
| Simulated shipping tracker | Multi-user accounts / sync |
| Optional local register/login | Push notifications, analytics |

## Features & functionality

### Pages

| Route | Page | What it does |
|-------|------|--------------|
| `/` | Home | Welcome banner, tagline, CTA to shop |
| `/about` | About | Store story + contact (email, phone, location) |
| `/login` | Login | Register / login (optional; guest checkout allowed) |
| `/products` | Products | Catalog by category with search + add to cart |
| `/cart` | Cart | Review items, adjust qty, remove, checkout |
| `/payment` | Payment | Choose payment mode, confirm, continue to shipping |
| `/shipping` | Shipping | Animated delivery progress until “Delivered” |
| `*` | Not found | 404 fallback |

### Shopping flow

1. **Browse** — Products in Vegetables, Fruits, Grocery, Snacks, Dairy (static data + `/public/products` images).
2. **Search** — Filter products by name on the products page.
3. **Cart** — Add items; quantities persist in `localStorage`. Totals shown in INR.
4. **Payment** — COD, GPay, PhonePe, or Paytm. Non-COD opens a placeholder UPI link; order session is saved, then user goes to shipping. Empty cart redirects back to cart.
5. **Shipping** — Step progress animation. On completion, cart and order session are cleared.

### Auth (optional)

- Register and login against credentials stored in the browser.
- Login is **not required** to shop or check out.
- Session restored from storage on reload.

### Cross-cutting

- Shared layout: header nav, footer, responsive shell.
- Per-page SEO via `react-helmet-async` (`PageSeo` + `PAGE_SEO`).
- Brand theme: green/orange tokens, Poppins, Tailwind utilities.

## Tech stack

- **React 19** + **TypeScript** (strict)
- **Vite 6** — dev server and production builds
- **Tailwind CSS v4** — theme in `tailwind.config.js` + `src/styles/theme.ts`
- **React Router 7** — SPA routing with lazy-loaded pages
- **react-helmet-async** — per-page SEO meta tags
- **Firebase Hosting** — static deploy of `dist/`

## Prerequisites

- Node.js 18+
- npm 9+
- Firebase CLI (for deployment): `npm install -g firebase-tools`

## Installation

```bash
npm install
```

Copy environment variables (optional):

```bash
cp .env.example .env
```

## Local development

```bash
npm run dev
```

Open [http://localhost:5173](http://localhost:5173).

## Build

```bash
npm run build
```

Output is written to `dist/` — static files ready for Firebase Hosting.

Preview production build locally:

```bash
npm run preview
```

## Lint

```bash
npm run lint
```

## Deployment — Firebase Hosting

Configured for Firebase project **arivoli-academy**, hosting site **sri-raja-super-mart**.

| Item | Value |
|------|--------|
| Firebase project | `arivoli-academy` |
| Hosting site | `sri-raja-super-mart` |
| Default URL | https://sri-raja-super-mart.web.app |
| Custom domain | https://srirajasupermart.com |

1. Install Firebase CLI: `npm install -g firebase-tools`
2. Login: `firebase login`
3. Build and deploy:

```bash
npm run build
firebase deploy --only hosting:sri-raja-super-mart
```

`firebase.json` and `.firebaserc` are already set up — no `firebase init` needed unless you change project or site.

### Custom domain (srirajasupermart.com)

Connect the domain in [Firebase Hosting — sri-raja-super-mart](https://console.firebase.google.com/project/arivoli-academy/hosting/sites/sri-raja-super-mart):

1. Click **Add custom domain** and enter `srirajasupermart.com` (and `www.srirajasupermart.com` if needed).
2. Add the **TXT** verification record at your DNS provider.
3. Add the **A** records Firebase provides for the apex domain.
4. Wait for SSL provisioning (can take up to 24 hours).

After DNS propagates, https://srirajasupermart.com will serve this site.

## Project structure

```
src/
├── app/              # AppProviders (Auth + Cart)
├── components/       # UI by domain (common, layout, auth, cart, products, …)
├── constants/        # ROUTES, SEO, categories, payment methods, env
├── data/             # Static products + site content
├── features/         # Contexts, storage, hooks, domain helpers
├── pages/            # Route screens (lazy-loaded)
├── routes/           # AppRoutes + router
├── styles/           # Global CSS + theme tokens
├── types/            # Shared TypeScript types
└── utils/            # storage, currency (INR), classNames
```

## Environment variables

| Variable | Description |
|----------|-------------|
| `VITE_APP_NAME` | Application display name |
| `VITE_APP_ENV` | `development` or `production` |

## Future expansion (not implemented)

- Backend API / CMS for catalog and orders
- Real authentication and multi-device sync
- Production payment gateway integration
- Admin tools for inventory and fulfillment

## License

Private — Sri Raja Super Mart.
