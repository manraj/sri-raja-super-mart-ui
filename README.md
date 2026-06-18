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

1. Install Firebase CLI: `npm install -g firebase-tools`
2. Login: `firebase login`
3. Initialize (first time): `firebase init hosting` — use `dist` as public directory, configure as SPA
4. Build and deploy:

```bash
npm run build
firebase deploy
```

`firebase.json` includes SPA rewrite rules so all routes serve `index.html`.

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
