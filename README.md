# Shreeji's Wood Website

Premium React and Vite website for Shreeji's Wood, a custom solid-wood furniture and furniture-polishing workshop serving Bhiwandi, Thane and the Mumbai Metropolitan Region.

## Local development

```bash
bun install
bun run dev
```

The local site runs at `http://localhost:3000`.

## Quality checks

```bash
bun run check
```

The check command runs TypeScript, all Node test suites and the production build. GitHub Actions runs the same gates on pull requests and pushes to `main` or `upgrade/**` branches.

## Production configuration

Set `VITE_SITE_URL` to the final public origin without a trailing slash. The default is the current public deployment:

```env
VITE_SITE_URL=https://shreejis-wood.vercel.app
```

## Consent-aware conversion analytics

The site now records conversion actions only after the visitor grants analytics consent. The local queue contains event names and coarse context only; it deliberately excludes names, phone numbers, form notes and order codes. If a consent-aware analytics provider is added later, the event layer forwards to an existing `dataLayer` or `gtag` automatically.

Events currently supported by the analytics module include estimator starts/saves, measurement or callback requests, trade enquiries, portfolio views, WhatsApp clicks and phone clicks. Add explicit `trackConversionEvent(...)` calls at completed form actions as the server-side CRM is connected.

## Production launch checklist

1. Confirm the business address, phone number, operating hours, warranty wording and public review figures with the client.
2. Replace demo project and order records with client-approved records before marketing the site.
3. Connect form submissions to the client's CRM or a server-side endpoint. Browser storage is suitable only for the demo.
4. Configure the approved consent-aware analytics property and verify conversion events in its live debugger.
5. Supply a 1200 × 630 social share image and replace the fallback image path in `RouteMetadata.tsx` if a dedicated asset is approved.
6. Run mobile Lighthouse and physical-device testing before paid traffic.
7. Confirm the final custom domain and update `VITE_SITE_URL`; the build generates canonical, robots and sitemap URLs from it.

## Architecture

- React 19 and TypeScript
- Vite 8
- Tailwind CSS 4
- Three.js interactive joinery atelier
- Motion, Lenis and Lucide icons
- Hash-based client routing
- Consent-aware first-party conversion event layer
- Installable PWA shell with conservative same-origin caching

## Notes

The website uses original local furniture imagery under `src/assets/images`. Do not replace it with unrelated stock imagery. Buyer-facing claims should stay specific and verifiable.
