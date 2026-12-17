# Manish & Eshika - Wedding Invitation

A premium, animated Indian wedding invitation built with **React 19 + Vite**, **GSAP 3 (+ ScrollTrigger)** and hand-drawn SVG art. The palette is pastel lavender and blush pink with antique gold detailing, with cream paper sections for the main invitation and calendar.

## What's included

- Full-screen animated opening cover (satin sash/bow, gate doors, curtains, wax seal)
- Hero reveal with couple photo and names
- Invitation introduction
- Save-the-Date calendar with animated day marker
- Wedding events cards with detail view and Google Maps links
- First-time "How to explore" tour (with replay)
- Background music control (`public/bg.mp3`)
- Quiet closing footer

## Run locally

Requirements: **Node.js 20.19+ or 22.12+** (needed by Vite 8).

```bash
npm install
npm run dev      # start the dev server
npm run build    # production build -> dist/
npm run preview  # preview the production build
```

## Customize

All names, dates and copy live in one place:

- **`src/data/weddingData.js`** - couple names, wedding date/venue, hero, calendar marker, events, music, and image paths.
- **`index.html`** - page `<title>` and meta description (keep in sync with the data file).

Images/music assets are served from `public/` (for example `hero.png`, event images, `bg.mp3`, `favicon.png`).

## Project structure

```
src/
  components/    Opening cover, hero, introduction, save-the-date, events, tour, footer, SVG art
  data/          weddingData.js (single source of truth)
  hooks/         usePrefersReducedMotion
  lib/           calendar helpers, gsap setup
  styles/        tokens.css (palette/type) and base.css (resets/primitives)
public/          Static assets (images, favicon.png, bg.mp3)
```

## Notes

- Animations respect `prefers-reduced-motion`.
- Decorative art is hidden from assistive tech (`aria-hidden`), while names, dates and venue remain real text.
- The opening interaction is click/tap guarded to prevent double-triggering.
