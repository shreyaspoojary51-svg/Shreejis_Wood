# Shreeji's Wood — Production Finish Checklist

The premium upgrade is live on `main`. Shipped: first-party lead intake (`/api/lead`) with a browser retry outbox, consent-gated GA4, privacy-safe conversion events, SEO and structured data, PWA shell with offline page and update notices, lazy-loaded 3D atelier, and a launch-check page.

**Fastest way to see what is left:** open `https://<your-domain>/setup.html` after each deploy. It shows green, amber or red for every setting below. It is not indexed and shows no secrets.

---

## 1. Configure lead delivery before paid traffic (blocker)

Set at least one in Vercel → Project → Settings → Environment Variables, then redeploy:

```bash
CRM_WEBHOOK_URL="https://your-crm-webhook.example/lead"
LEAD_EMAIL_WEBHOOK_URL="https://your-email-automation-webhook.example/lead"
```

A Zapier or Make "catch hook" that emails the workshop and adds a Google Sheets row works well for a demo. Until one is set, `/api/lead` returns a retryable error and enquiries wait in the visitor's browser outbox.

Verify: `/setup.html` shows **Lead delivery** green, then submit one test enquiry and confirm it arrives.

---

## 2. Analytics destination

```bash
VITE_GA4_MEASUREMENT_ID="G-XXXXXXXXXX"
```

GA4 loads only after the visitor chooses "Allow analytics" (Consent Mode v2 defaults to denied). Mark `measurement_requested`, `callback_requested`, `estimate_saved` and `trade_enquiry` as key events in GA4.

---

## 3. Production domain

```bash
VITE_SITE_URL="https://www.your-domain.in"
```

`robots.txt`, `sitemap.xml` and canonical URLs are generated from it at build time.

---

## 4. Lazy 3D loading — DONE

Shipped in PR #6. A targeted Vite resolver (`homepage-lazy-atelier` in `vite.config.ts`) redirects only `HomePage.tsx`'s import of `./WoodJoineryAtelier3D` to `src/components/HomeAtelierShim.tsx`, which provides the viewport-aware `ViewportAtelier3D`. `HomePage.tsx` is unchanged.

Verify on the live site: DevTools → Network → reload the homepage. The `three-*.js` chunk should appear only as you scroll toward the 3D studio.

---

## 5. Responsive image variants (largest remaining speed win)

The six JPEGs in `src/assets/images/` are 838–907 KB each. `ResilientImage.tsx` already supports `<picture>`, `srcSet`, AVIF/WebP and explicit dimensions.

```bash
bun add -d sharp-cli
for w in 480 768 1200 1600; do
  for f in src/assets/images/*.jpg; do
    b=$(basename "${f%.jpg}")
    npx sharp -i "$f" -o "src/assets/images/${b}-${w}.avif" resize $w
    npx sharp -i "$f" -o "src/assets/images/${b}-${w}.webp" resize $w
  done
done
```

Then pass the sources and intrinsic width/height at each `ResilientImage` call site.

---

## 6. Remove unused scaffold dependencies

```bash
bun remove @google/genai express dotenv @types/express
```

Use `bun remove` so `bun.lock` regenerates; CI runs `bun install --frozen-lockfile`.

---

## 7. PNG icons and share image

- `public/icon-192.png`, `public/icon-512.png` and `public/apple-touch-icon.png` (180×180) exported from `public/favicon.svg`; add them to `manifest.webmanifest` and `<link rel="apple-touch-icon">` in `index.html`.
- A 1200×630 share image referenced by the Open Graph and Twitter meta in `RouteMetadata`.

---

## 8. Client sign-off on public claims (blocker for ads)

Use `docs/CLAIMS-SIGNOFF.md`: establishment year (2000), rating and review count (4.0, about 145), 5-year warranty wording, business hours, full address, portfolio and order records, turnaround and free-measurement conditions.

---

## 9. Final testing

- Real-device pass on iOS Safari and Android Chrome: hero, 3D atelier, estimator, drawers, footer.
- Production Lighthouse run (mobile).
- Keyboard-only and screen-reader pass on the estimator and booking drawer.

---

## Housekeeping

- Close PR #2 (abandoned rewrite). Do not merge it.
- Delete merged working branches: all `upgrade/*` and `finalize/*`.
