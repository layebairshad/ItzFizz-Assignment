# Scroll-driven hero section

Hero section with load animations and scroll-linked car motion. Built with Next.js, Tailwind, and GSAP.

## Run locally

```bash
npm install
npm run dev
```

Open [http://localhost:3000](http://localhost:3000). Scroll down to see the car animation.

## Deploy (e.g. GitHub Pages)

Build and export as static site:

```bash
npm run build
```

Use the `out` folder with GitHub Pages, or deploy to Vercel/Netlify with the built app.

## Stack

- Next.js 14 (App Router)
- Tailwind CSS
- GSAP + ScrollTrigger + useGSAP

## Features

- **Hero layout:** Headline “W E L C O M E   I T Z F I Z Z”, four impact stats, full-bleed car image
- **Load:** Staggered headline reveal (per character), then stats fade/slide in
- **Scroll:** Car position/scale tied to scroll progress (transform-only, no layout thrashing)
