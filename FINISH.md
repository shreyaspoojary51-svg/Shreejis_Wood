# Shreeji's Wood — Production Finish Checklist

The premium upgrade is live on `main`. This file lists the few remaining tasks,
each with the exact commands or edits needed. Everything here is a local or
operational task — the design, SEO, analytics, PWA and accessibility work is
already merged.

---

## 1. Switch on lazy 3D loading (the main performance win)

The Three.js atelier currently loads with the homepage. `ViewportAtelier3D.tsx`
already exists on `main` and loads the scene only when the user scrolls near it,
then releases the WebGL context when the section leaves the viewport or the tab
is hidden. It just needs to be wired into `HomePage.tsx`.

Open `src/components/HomePage.tsx`:

```ts
// Near the top, replace this import:
import { WoodJoineryAtelier3D } from './WoodJoineryAtelier3D';
// with:
import { ViewportAtelier3D } from './ViewportAtelier3D';
```

Then find the single JSX tag in the "ACT IV" block:

```tsx
<WoodJoineryAtelier3D
  onQuoteSelection={(wood, finish, category, dimensions) =>
    onStartEstimate(category ?? 'dining', {
      wood,
      finish,
      lengthFt: dimensions?.lengthFt,
      depthFt: dimensions?.depthFt,
    })
  }
/>
```

Rename the opening and closing tag to `<ViewportAtelier3D ...>`. The props are
identical (`onQuoteSelection`), so nothing else changes.

Note: `ViewportAtelier3D`'s poster already carries `id="timber-atelier-3d"`,
which the hero's "Inspect 3D Joinery Studio" button scrolls to. The atelier is
not inside an `id="timber-atelier-3d"` wrapper in `HomePage.tsx` today, so no id
needs removing — but double-check after the swap that the button still scrolls
to the section.

Then:

```bash
bun run check   # typecheck + tests + build
git commit -am "Lazy-load Three.js atelier on the homepage"
git push
```

Why this wasn't done remotely: `HomePage.tsx` is ~31 KB and the remote editing
tools truncate reads at 30 KB, so a full-file rewrite could not be guaranteed
byte-perfect. This two-line edit is safe and instant in a local editor.

---

## 2. Generate responsive image variants (largest Core Web Vitals win)

The six source JPEGs in `src/assets/images/` are 838–907 KB each.
`ResilientImage.tsx` already supports `<picture>`, `srcSet`, AVIF/WebP and
explicit dimensions — it just needs real derivative files.

```bash
# Example with sharp-cli (install first: bun add -d sharp-cli)
for w in 480 768 1200 1600; do
  for f in src/assets/images/*.jpg; do
    sharp -i "$f" -o "src/assets/images/$(basename "${f%.jpg}")-${w}.avif" resize $w
    sharp -i "$f" -o "src/assets/images/$(basename "${f%.jpg}")-${w}.webp" resize $w
  done
done
```

Then pass the generated sources + intrinsic width/height at each
`ResilientImage` call site (hero, collection gallery, portfolio, restoration).

---

## 3. Remove unused scaffold dependencies

`@google/genai`, `express`, `dotenv` and `@types/express` are leftovers from the
AI Studio scaffold; the app is a pure client-side Vite build.

```bash
bun remove @google/genai express dotenv @types/express
```

Use `bun remove` (not a manual `package.json` edit) so `bun.lock` regenerates —
CI runs `bun install --frozen-lockfile` and will fail on a hand-edited manifest.

---

## 4. PWA + social assets

- Export `public/icon-192.png` and `public/icon-512.png` (plus a maskable
  variant) from `public/favicon.svg`, and reference them in the web manifest.
- Create a dedicated 1200×630 share image and point the Open Graph / Twitter
  image meta at it in `RouteMetadata`.

---

## 5. Production domain

Set `VITE_SITE_URL` to the final custom domain before the production build.
`robots.txt`, `sitemap.xml` and canonical URLs are generated from it at build
time. It currently defaults to the Vercel preview domain.

---

## 6. Lead capture (do before any paid traffic)

Enquiries are currently stored in `localStorage` and handed off via WhatsApp.
A cleared cache or a device change loses the enquiry. Connect a server endpoint
or CRM (with retry and a visible failure state) so no lead is lost. This is the
most important operational item before advertising.

---

## 7. Analytics destination

Consent-aware, privacy-safe events already fire (no names, phone numbers, notes
or order codes leave the browser). They sit in a first-party queue until a
destination is connected. Add a GA4 or GTM container to start collecting.

---

## 8. Client sign-off on public claims

Confirm these before launch — they appear on the live site and should not ship
unverified:

- Establishment year (2000)
- Rating and review count (4.0, ~145 — from `BUSINESS_FACTS`)
- 5-year structural warranty wording
- Business hours (Mon–Sun, 10:00–20:00)
- That portfolio projects and any order/tracker records are real or clearly
  labelled as illustrative

---

## 9. Final pre-launch testing

- Real-device pass on iOS Safari and Android Chrome (hero, 3D atelier, estimator,
  drawers, footer).
- Production Lighthouse run (performance + accessibility).
- Keyboard-only and screen-reader pass on the estimator and booking drawer.

---

## Housekeeping

- Close PR #2 (abandoned rewrite — superseded, do not merge).
- Delete stale branches once confirmed merged: `upgrade/*`, `finalize/*`.
