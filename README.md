# Sri Raja Super Mart

Coming-soon landing page for **Sri Raja Super Mart** — built with React, TypeScript, Vite, Tailwind CSS, and React Router.

## Tech stack

- **React 19** + **TypeScript**
- **Vite** — dev server and production builds
- **Tailwind CSS v4** — theme colors in `tailwind.config.js` + `src/styles/theme.ts`
- **React Router** — SPA routing with lazy-loaded pages
- **react-helmet-async** — per-page SEO meta tags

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
├── components/
│   ├── common/       # PageBanner, PageSeo, CardContainer, …
│   └── layout/       # Header, Footer, MainLayout
├── constants/        # ROUTES, SEO, env
├── data/             # Site content for the landing page
├── pages/            # HomePage, NotFoundPage
├── routes/           # AppRoutes.tsx
├── styles/
└── utils/
```

## Environment variables

| Variable | Description |
|----------|-------------|
| `VITE_APP_NAME` | Application display name |
| `VITE_APP_ENV` | `development` or `production` |

## Future expansion (not implemented)

Architecture is prepared for additional pages, CMS/API integration, and backend services.

## License

Private — Sri Raja Super Mart.
