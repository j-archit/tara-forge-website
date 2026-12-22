# TaraForge3D website

The public TaraForge3D site is a Next.js application exported as static files and hosted on GitHub Pages at [taraforge3d.in](https://taraforge3d.in). It presents services, a gallery, and a manual quote path. The preview catalogue remains at `/shop/` for later use, with no public navigation or homepage promotion and with `noindex` metadata. The old standalone dashboard has been retired. `main` is the public static site; it does not deploy an admin interface or a functional intake backend.

## Customer journey today

1. A customer emails a design file and project details, or contacts the studio on WhatsApp.
2. TaraForge3D responds within 24 hours to discuss the file, material, quantity, price, and estimated production time.
3. Once the quote and 3D files are final, the customer pays a 50% advance by UPI to confirm the project.
4. Production begins after the final files and advance arrive. Typical projects are completed within 48 hours from that point, subject to print time and project requirements.
5. The finished print is inspected. The remaining 50% is due before shipping; dispatch details are then shared with the customer.

The quote page shows a blurred form behind a contact card. The form is artwork only (`src/components/QuoteBackdrop.tsx`): it collects and sends nothing, and it is inert and hidden from assistive technology. The card's email and WhatsApp actions are the only intake paths.

The [shipping, returns and refunds page](https://taraforge3d.in/shipping-returns/) explains pan-India shipping at actual cost, pre-dispatch images, delivery-damage claims, custom-print returns, and refund processing. The shop and quote pages link to it.

## Local development

See [the measurement guide](docs/analytics-measurement.md) for production-only
analytics, page-view ownership, contact-intent definitions and the weekly review.

Use Node.js 24 and npm.

```powershell
npm ci
npm run dev
```

Open `http://localhost:3000`. For a production export:

```powershell
npm run lint
npm test
npm run build
npm run test:browser
npx serve out
```

Install a Playwright browser once with `npx playwright install chromium` (Windows test runs use installed Edge by default). Browser tests serve `out/` on port 8766. Open the local URL printed by `serve` for manual review. Archivo, IBM Plex Mono and multilingual logo fonts are licensed local WOFF2 assets under `public/fonts/`; builds do not download fonts. The original colours, layout, effects and interactions are retained.

The homepage uses generated WebP variants for the hero and business-printing preview; Team uses responsive portrait variants. The current Gallery entry image also has preview sizes listed in `src/data/gallery-performance-images.json`; other or newly managed images retain their original source, and full-size Gallery viewing is unchanged. After replacing source artwork or adding a preview mapping, run `npm run assets:performance` to regenerate the static sizes; the originals remain available as fallbacks. Mobile comparison animation starts with the Play control; desktop autoplay is retained.

After re-vendoring fonts with `tools/design/install-fonts.mjs`, run `python tools/design/optimize-fonts.py` in an isolated environment containing `fonttools[woff]==4.69.1`. This derives the smaller Latin Archivo file used by the preload and stylesheet, preserving all glyphs and the site's 300–800 weights and 100%/118% widths. Both original and derived files and the OFL licence are committed; normal builds do not need Python or download fonts.

## Edit content

| Content | Source |
| --- | --- |
| Contact details, payment terms, quote timing, customer journey, shop notice | `src/data/siteContent.ts` |
| Services and their presentation data | `src/data/services.ts` |
| Preview catalogue and indicative prices (local editor) | `content/products.json` |
| Gallery entries (local editor) | `content/gallery.json` |
| Home page FAQ | `src/data/faqs.ts` |
| Customer testimonials | `src/data/testimonials.ts` |
| Quote email template | `src/lib/contact.ts` |
| Shipping, returns and refunds policy | `src/app/shipping-returns/page.tsx` |

On Windows, double-click **Launch Content Manager.cmd** in the repository root. It installs locked dependencies on first use, starts the localhost-only gallery/catalogue editor and website preview, and opens its private launch link in your browser. Keep its terminal window open while editing. Alternatively run `npm run content:manage` from a terminal. Save locally, check **Website preview**, then use **Publish…** to commit and push managed content from `main` without Git commands. The editor itself is not deployed to GitHub Pages. See [the local editor guide](docs/local-content-manager.md) for image limits, backups, security and publishing steps.

Other content files remain manual edits. Product cards are inquiries, not a checkout. Check every product description and indicative price against what can actually be supplied before publishing it.

## Deployment and current boundary

`next.config.ts` sets `output: "export"` and `trailingSlash: true`. Pushing `main` runs `.github/workflows/deploy-pages.yml`: it installs dependencies, lints, runs tests, builds `out/`, and deploys that directory to GitHub Pages. `public/CNAME` defines the custom domain.

## Architecture boundary

This repository holds only the public static pages and the localhost-only content editor. It has no server routes, and it should stay that way: work that needs a server does not belong here.

- **Uploads, slicing, pricing and quote status** belong to a separate quote service with its own codebase. It is planned, not built. When it exists, the quote page will call it over a configured HTTPS origin.
- **ERPNext** stays private. The website never calls it, and no ERP address or credential belongs in this repository.
- The earlier in-app upload relay and form logic were removed in December 2026. The `feat/full-stack-rewrite` branch is an older, superseded design kept for reference; do not merge it.

See [the browser test plan](docs/browser-testing-plan.md) for the next quality phase and [the policy draft](docs/customer-policy-draft.md) for remaining cancellation, revision, and warranty decisions.

### Preview the published static export

After `npm run build`, run `npm run preview` (or `npm start`) and open
`http://127.0.0.1:3000`. Use `npm run preview -- --port 8765` for another port.
This serves `out/` locally, including directory routes, without a backend.
Rebuild after editing to refresh this preview. `npm run dev` remains the live-editing preview.
Gallery card sizes and modal thumbnails are generated automatically during builds;
the original managed images remain available in the project viewer.
