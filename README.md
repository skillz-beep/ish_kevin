# Ish Kevin — Official Artist Website

A responsive artist website for Ish Kevin and Trappish Records, built with Next.js, React and Tailwind CSS.

## Run locally

```bash
npm install
npm run dev
```

Open http://localhost:3000.

## Production build

```bash
npm run build
```

The project uses a static export and writes the production site to `dist/`.

## Cloudflare Pages

- Build command: `npm install && npm run build`
- Build output directory: `dist`
- Production branch: `main`

## Project structure

- `src/app/page.tsx` — public artist website
- `src/app/layout.tsx` — document metadata and root layout
- `src/app/globals.css` — global styles
- `public/images/` — artist images and cover artwork

The next phase adds a private management dashboard, Supabase-backed content editing and uploads, analytics, events, an EPK and booking enquiries. Admin permissions must be enforced with Supabase Auth and Row Level Security.
