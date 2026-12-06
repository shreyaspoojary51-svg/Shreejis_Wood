# Shreeji's Wood Website

Premium React and Vite website for Shreeji's Wood, a custom solid-wood furniture and furniture-polishing workshop serving Bhiwandi, Thane and the Mumbai Metropolitan Region.

## Local development

```bash
npm install
npm run dev
```

The local site runs at `http://localhost:3000`.

## Quality checks

```bash
npm run lint
npm run build
```

A GitHub Actions workflow runs both checks on pull requests and pushes to `main` or `upgrade/**` branches.

## Production launch checklist

1. Replace `https://example.com` in `public/robots.txt` and `public/sitemap.xml` with the final production domain.
2. Confirm the business address, phone number, operating hours, warranty wording and public review figures with the client.
3. Replace demo project/order records with client-approved records before marketing the site.
4. Connect form submissions to the client's CRM or server-side endpoint. Browser storage is suitable only for the demo.
5. Add an analytics property and track `estimate_started`, `estimate_saved`, `measurement_requested`, `whatsapp_clicked` and `phone_clicked` events.
6. Run Lighthouse on the production deployment and confirm Core Web Vitals on mobile.

## Architecture

- React 19 and TypeScript
- Vite 8
- Tailwind CSS 4
- Three.js interactive joinery atelier
- Motion, Lenis and Lucide icons
- Hash-based client routing

## Notes

The website uses original local furniture imagery under `src/assets/images`. Do not replace it with unrelated stock imagery. Buyer-facing claims should stay specific and verifiable.
