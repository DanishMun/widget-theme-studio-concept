# Widget Theme Studio — independent concept demo

> **Independent, unofficial concept by Danish Munawar. Not affiliated with, endorsed by, or built for Lipscore.**
> No Lipscore logos, brand assets, or private data are used. Every product, store, review, and rating in the demo is mock data, and there are no external images or fonts.

## The problem this explores

Lipscore's public knowledge base describes basic widget customisation as limited to **2 formats, 4 colours, and 4 star shapes**, with advanced styling requiring hand-written CSS or paid support time (listed at 1550 NOK/hour):

- Source: https://lipscore.com/kb/customization-of-widgets/

Public G2 reviews similarly flag limited customisation and an interface that feels dated. For a merchant who wants review widgets to match their store's brand, that leaves an awkward gap: too little control in the basic editor, and a jump straight to code or billable help for anything more.

## The concept

**Widget Theme Studio** is a visual editor that fills that gap — no CSS knowledge required, with an export for developers who want it:

- **Controls** — brand colour and accent/star colour (colour picker, hex field, and presets), font choice from system font stacks, corner-radius slider, four star styles (classic, rounded, outline, minimal), compact/big widget format, and light/dark store preview.
- **Live preview on a mock product page** — rating summary widget (score, stars, rating distribution), a review list with mock reviews, and a service-review badge, with a desktop/mobile width toggle. Every control updates the preview instantly via CSS variables.
- **Automatic accessibility check** — WCAG contrast ratios are computed live for brand-on-surface, stars-on-surface, button text on brand, and body text, with pass/fail badges against 4.5:1 (text) and 3:1 (graphics) targets. Failing colours get a one-click fix that nudges the colour until it passes.
- **Export panel** — generated CSS variables plus a ready-to-paste `<style>` snippet, with a copy-to-clipboard button.
- **Accessible by construction** — labelled controls, fieldsets/legends for grouped options, `aria-pressed` toggles, visible focus states, a skip link, live-region copy feedback, responsive layout, and `prefers-reduced-motion` support.

## Tech

Vite + React + TypeScript. Contrast maths (WCAG relative luminance / contrast ratio), accessible-colour suggestion, and CSS generation live in `src/lib/theme.ts` as pure functions, covered by Vitest unit tests in `src/lib/theme.test.ts`.

## Run it

```bash
npm install
npm run dev
```

## Test and build

```bash
npm test        # Vitest unit tests (contrast calculation + CSS-variable generation)
npm run build   # TypeScript check + Vite production build into dist/
npm run preview # serve the production build locally
```

## Notes

- Mock data only: the fictional store "Fjell & Form", its product, prices, and all reviews/ratings are invented for this demo.
- Fonts are system stacks only; no external images, fonts, or network assets.
- This is a standalone concept built to accompany a job application. It is not a Lipscore product and makes no claim about Lipscore's internal roadmap.
