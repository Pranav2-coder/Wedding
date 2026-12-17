# Aarav & Anaya ÃƒÂ¢Ã¢â€šÂ¬Ã¢â‚¬Â Wedding Invitation (Milestone 1)

A premium, animated Indian wedding invitation built with **React 19 + Vite**, **GSAP 3 (+ ScrollTrigger)** and hand-drawn SVG art. The palette is pastel lavender and blush pink with antique gold detailing, set in Cormorant Garamond, Pinyon Script, Jost and Tiro Devanagari Hindi.

> **Milestone 1 scope ÃƒÂ¢Ã¢â€šÂ¬Ã¢â‚¬Â what is in this build**
>
> 1. Full-screen animated opening cover (satin sash, satin bow, wax seal)
> 2. Invitation introduction (arched card, monogram medallion, names, message, florals)
> 3. Save the Date (letterpress calendar card, highlighted wedding day, when/where panel) with ScrollTrigger reveals
> 4. A quiet closing footer
>
> **Deliberately not included:** RSVP, registration form, guest login, database, attendance tracking, admin dashboard.

---

## Run locally

Requirements: **Node.js 20.19+ or 22.12+** (needed by Vite 8) and npm.

```bash
npm install
npm run dev        # http://localhost:5173
```

Other scripts:

```bash
npm run build      # production bundle in dist/
npm run preview    # serve the production build locally (http://localhost:4173)
```

The fonts are loaded from Google Fonts in `index.html`; an internet connection is needed for the exact typefaces (sensible serif/sans fallbacks are declared in `tokens.css`). Everything else ÃƒÂ¢Ã¢â€šÂ¬Ã¢â‚¬Â artwork, textures, favicon ÃƒÂ¢Ã¢â€šÂ¬Ã¢â‚¬Â is local.

---

## The experience

1. **Opening cover** ÃƒÂ¢Ã¢â€šÂ¬Ã¢â‚¬Â The page opens on a full-screen invitation sealed with a satin sash, a ribbon bow and a rose-wax seal stamped with the couple's monogram. The cover composition is vertically centred on tall portrait screens and switches to a compact stacked layout on landscape phones.
2. **Opening the invitation** ÃƒÂ¢Ã¢â€šÂ¬Ã¢â‚¬Â Clicking / tapping the bow (or pressing `Enter` / `Space` while it is focused) plays a ~1.7s GSAP timeline:
   - the wax seal catches the light, tilts and pops off in a burst of gold sparks;
   - the butterflies flutter away, the bow loops/tails/knot untie, and the two halves of the satin sash slide off the edges;
   - the cover swings open like the front flap of a folded card (`rotateX`) and dissolves into the introduction.
   - While the timeline runs, the button is disabled and further clicks/key presses are ignored; page scroll stays locked until it finishes.
3. **Invitation introduction** ÃƒÂ¢Ã¢â€šÂ¬Ã¢â‚¬Â Revealed beneath the cover with a staggered GSAP reveal (skipped for reduced motion). Contains the invocation, oval monogram/photo medallion, eyebrow, lead line, names, divider, message, date/venue and a bouquet spilling over the bottom edge, plus two drifting butterflies and a **Save the Date** scroll cue.
4. **Save the Date** ÃƒÂ¢Ã¢â€šÂ¬Ã¢â‚¬Â A rounded lavender "page" rising under the introduction. The heading, calendar card and when/where panel enter via ScrollTrigger (`once: true`) with a cell-by-cell stagger and a pop on the wedding-day medallion; corner sprigs scrub-parallax and ambient butterflies drift. The calendar is generated from a single ISO date.
5. **Footer** ÃƒÂ¢Ã¢â€šÂ¬Ã¢â‚¬Â Monogram, names, dotted date and a short closing line.

---

## Editing your details

Everything visitor-facing is driven by **`src/data/weddingData.js`**. The shipped names, date, venue and wording are placeholders ÃƒÂ¢Ã¢â€šÂ¬Ã¢â‚¬Â replace them with your own.

| Field | What it controls |
| --- | --- |
| `partnerOne.firstName`, `partnerTwo.firstName` | Names on the cover, introduction, calendar monogram and monogram seals (initials are derived automatically) |
| `wedding.isoDate` | Single source of truth for the date: weekday, long/short/dotted formats, calendar month/year and highlighted day |
| `wedding.time`, `wedding.venue`, `wedding.city`, `wedding.cityShort` | Cover city, intro/venue lines, when/where panel, footer |
| `invocation` | Sanskrit invocation shown on the cover and introduction |
| `cover.blessing`, `cover.hint`, `cover.openedHint` | Cover eyebrow and call-to-action text |
| `intro.eyebrow`, `intro.lead`, `intro.unionLine`, `intro.message`, `intro.scrollCue` | Introduction wording |
| `saveTheDate.eyebrow`, `.title`, `.dayLabel`, `.whenLabel`, `.whereLabel`, `.note` | Save-the-Date heading, legend and info labels |
| `photos.couple`, `photos.coupleAlt` | Optional couple photograph (see below) |
| `footer.line` | Closing footer sentence |

### Using a real photograph

1. Drop the image into `public/photos/` (e.g. `public/photos/couple.jpg`).
2. Set `photos.couple` to `'/photos/couple.jpg'` and update `photos.coupleAlt`.

Leave `photos.couple` empty and the medallion shows a hand-illustrated gold `A & A` monogram with a "Photo coming soon" caption instead. The photograph is cropped to an oval inside the gilded frame.

### Page title & social meta

Update `<title>`, the description and `og:` tags in **`index.html`** to match your names and date ÃƒÂ¢Ã¢â€šÂ¬Ã¢â‚¬Â they are sample text just like the data file.

### Fonts

The Google Fonts request lives in `index.html`; font families are exposed as CSS variables (`--font-serif`, `--font-script`, `--font-sans`, `--font-devanagari`) in `src/styles/tokens.css`.

---

## Project structure

```
index.html                     document shell, fonts, title & meta
public/favicon.png             custom favicon
src/
  main.jsx                     React entry
  App.jsx                      phase state machine (closed ÃƒÂ¢Ã¢â‚¬Â Ã¢â‚¬â„¢ opening ÃƒÂ¢Ã¢â‚¬Â Ã¢â‚¬â„¢ open),
                               scroll lock, inert content, focus hand-off, deep links
  data/weddingData.js          ÃƒÂ¢Ã¢â‚¬Â Ã‚Â single editable data file
  hooks/usePrefersReducedMotion.js
  lib/
    motion.js                  GSAP + ScrollTrigger registration, shared TIMING
    calendar.js                ISO date parsing, formatting, month grid builder
    svg.js                     small SVG helpers (wobble seal path, ids)
  styles/
    tokens.css                 colour, type, spacing, motion & z-index tokens
    base.css                   reset, paper grain, utilities, reduced-motion safety net
  components/BackgroundMusic.jsx   optional background music control
  components/
    OpeningCover.jsx / .css    full-screen cover + entrance / idle / opening timelines
    RibbonBow.jsx              hand-drawn satin bow (loops, tails, knot as separate groups)
    WaxSeal.jsx                hand-drawn wax seal with monogram, rim & glint
    InvitationIntro.jsx / .css arched introduction card + reveal timeline
    PhotoMedallion.jsx / .css  oval gilded medallion (photo or monogram placeholder)
    SaveTheDate.jsx / .css     calendar card + ScrollTrigger reveals
    SiteFooter.jsx / .css      closing note
    FloralDecoration.jsx       custom floral SVGs: corner, garland, sprig, divider,
                               intro-bottom, card-corner
    ButterflyDecoration.jsx    custom butterfly SVG (lavender / blush tones)
```

### Design tokens

All colour, typography, radii, shadows and motion values are CSS custom properties in `src/styles/tokens.css` (`--plum-*`, `--lavender-*`, `--blush-*`, `--gold-*`, `--font-*`, `--ease-silk`, `--dur-*`, `--z-cover`, ÃƒÂ¢Ã¢â€šÂ¬Ã‚Â¦). Components never hard-code raw palette values outside their own bespoke gradients.

---

## Artwork & assets

Every visual is custom and local ÃƒÂ¢Ã¢â€šÂ¬Ã¢â‚¬Â no stock photography, icon packs or remote images:

- **Florals** (corner sprays, bottom garlands, bouquets, dividers, gilded corner flourishes) are vector SVGs generated in `FloralDecoration.jsx`.
- **Butterflies** are a single SVG component with recolourable tones.
- **Satin bow & wax seal** are hand-built SVGs (`RibbonBow.jsx`, `WaxSeal.jsx`) with unique gradient/filter ids per instance (`useId` + `sanitizeId`), so the bow can appear on both the cover and the calendar card.
- **Paper grain** is a CSS/SVG noise texture (`base.css`), and the **favicon** is a small custom icon.
- Wait-free layout: the SVG art has explicit viewBoxes, and all text uses `display=swap` web fonts with system fallbacks.

---

## Motion & accessibility

- **Reduced motion** ÃƒÂ¢Ã¢â€šÂ¬Ã¢â‚¬Â `prefers-reduced-motion: reduce` is honoured through `usePrefersReducedMotion`. The cover becomes static (no entrance, no idle loops), opening is a short 0.5s cross-fade, the intro/Save-the-Date content is shown statically with no ScrollTrigger or ambient animation, and a CSS safety net disables transitions/animations. Deep-link scrolling switches to instant.
- **Keyboard** ÃƒÂ¢Ã¢â€šÂ¬Ã¢â‚¬Â The bow is a real `<button>` with an accessible label; `Tab` reaches it first, `Enter`/`Space` opens. After opening, focus moves to the introduction heading, a "Skip to the invitation" link becomes available, and the scroll cue is a normal anchor to `#save-the-date`.
- **Inert background** ÃƒÂ¢Ã¢â€šÂ¬Ã¢â‚¬Â Until the cover is opened, `<main>` is `inert` and `aria-hidden`, so screen readers and keyboard users cannot reach hidden content. Scroll is locked via `html.is-locked`.
- **Deep links** ÃƒÂ¢Ã¢â€šÂ¬Ã¢â‚¬Â Opening `/#save-the-date` still shows the sealed cover first; once opened, the page scrolls to the Save-the-Date section. `/#invitation` lands on the introduction.
- **Decorative art is hidden from assistive tech** (`aria-hidden`), while names, dates and venue are real, selectable text. A screen-reader-only label reads the couple's names naturally ("Aarav and Anaya").
- **Cleanup** ÃƒÂ¢Ã¢â€šÂ¬Ã¢â‚¬Â All GSAP timelines, ScrollTriggers, idle loops and the `document.fonts.ready` timer are created inside `gsap.context` / refs and reverted or killed on unmount. Repeated clicks during the opening animation are ignored (`disabled` + a ref guard).
- **No console errors or GSAP warnings** ÃƒÂ¢Ã¢â€šÂ¬Ã¢â‚¬Â verified in the dev server and the production build across mobile, tablet, landscape and reduced-motion runs (only Vite's dev connect message and React DevTools notice appear in development).

---

## Responsive behaviour

Mobile-first CSS. Verified at 320ÃƒÆ’Ã¢â‚¬â€568, 360ÃƒÆ’Ã¢â‚¬â€640, 390ÃƒÆ’Ã¢â‚¬â€844, 844ÃƒÆ’Ã¢â‚¬â€390 (landscape phone), 820ÃƒÆ’Ã¢â‚¬â€1180 (tablet), 1280ÃƒÆ’Ã¢â‚¬â€720 and 1440ÃƒÆ’Ã¢â‚¬â€900. The cover, intro card, bouquet, calendar grid and info panel all scale fluidly with `clamp()`; no horizontal overflow at any of these sizes.

---

## Notes on the reference

No reference video file was present in the workspace when this milestone was built, so the visual direction was implemented from the written art direction (pastel lavender & blush, delicate florals, cursive + serif typography, satin ribbons and bows, wax seals with gold detailing, soft paper textures, floral borders, butterflies, premium romantic feel). If you supply the reference, colour/motion/typography choices can be tuned against it without changing the component structure.

## Background music (optional)

Place an audio file in public/ (for example public/bg.mp3) and set music.src in src/data/weddingData.js (default: /bg.mp3). A small Music on/off button appears; playback is started on the opening interaction (browser-safe) and can be toggled anytime. Leave music.src empty to hide it.
