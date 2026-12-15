# Website review fixes — 15 December 2026

Reviewed locally and approved by the owner for commit and push after verification.
The isolated checkout starts at published `origin/main` (`761d6ce`); the Mac main
checkout's unrelated intake cleanup and attribution draft remain untouched.

## Edit surface

- Analytics: preserve exact HTTPS production-host and automation guards. Add a
  noindex `/staff/` browser opt-out utility using the existing localStorage key.
  Contact links bypass the text heatmap; contact CTA destinations become method
  names, never email/WhatsApp URLs. Measurement version becomes `2026-12-15`.
- Images: add generated 256/320/640px gallery options, plus smaller B2B photo and
  hero options. Select mobile contain-image sizes using their painted proportions
  instead of the full card width. Original artwork, full-size modal photos,
  desktop layout and the hero's eager/high-priority discovery remain intact.
  Existing image quality (88) and alpha quality (100) are retained. New generated
  files add approximately 2.3 MiB to the repository; visitors download only their
  selected responsive variants.
- Accessibility: gallery project headings become level 2. Project controls include
  the visible “View project” label. The rotating brand derives its accessible name
  from its actual text, with a screen-reader-only home description, avoiding an
  overriding label that disagrees with the rotating script.
- Search: the four visible “Learn More” labels remain unchanged. Screen-reader-only
  service context makes each link descriptive. The hero gallery accessible name
  starts with its visible label. Public page copy, colours and positioning remain
  unchanged; no Gallery/enquiry redesign or service expansion is included.
- Documentation: practical staff testing steps and a concrete private-workflow
  attribution handoff. No Google settings, filters, credentials or scopes changed.

## Local measurements

Lighthouse **13.8.0**, Chrome Headless Shell **153.0.8010.12**, default simulated
mobile throttling, same machine and preview server. Two alternating before/after
runs per page after build/tests finished; separate fresh browser runs. Baseline
is an unchanged export of `761d6ce`, not the older 13.7 audit. Both local origins
exclude Google Analytics under the existing host guard. Resource totals can vary
with lazy loading/prefetch; figures below average the two runs.

| Check | Before | Proposed |
|---|---:|---:|
| B2B performance score | 97, 97 | 98, 98 |
| B2B LCP | 2.48s | 2.18s |
| B2B total transfer | 1.78 MB | 1.38 MB |
| Gallery performance score | 93, 93 | 95, 95 |
| Gallery LCP | 2.94s | 2.63s |
| Gallery total transfer | 1.79 MB | 1.42 MB |
| Gallery accessibility | 98, 98 | 100, 100 |

Gallery's heading-order and visible-label/name audits pass. The brand-link audit
has no violations (not applicable on B2B once the explicit override is removed).
A separate final Home run scores SEO 100 and passes descriptive link text; this
is not a paired Home performance comparison. No quote layout change was made for
an issue that did not reproduce consistently in the evidence.

These are local synthetic measurements, not fresh PageSpeed Insights or CrUX
field data. They do not establish real-user speed, ranking, demand or lost sales.
Raw JSON and screenshots are in the ignored local directory
`output/playwright/analytics-review/`. Full-page review artifacts stitch actual
viewport captures because Chrome 153's beyond-viewport screenshot omitted some
transparent images despite correct normal rendering; viewport captures are also
included. This capture workaround does not alter website code or images.

## Verification and review

- Full unit suite: 78 checks, including analytics guards/contact privacy, image
  dimensions/transparency and content-manager/publishing protections.
- Full browser suite: **112 passed** on the final build. Browser coverage includes
  staff opt-out persistence and explicit restoration, blocked
  storage, real bootstrap queues with Google's transport intercepted, contact
  privacy across all quote/footer contact links, accessible labels and headings;
  existing gallery/modal, hero, content manager, SEO and customer journey checks.
- ESLint and production build/TypeScript checks pass. The layout captures show no
  horizontal overflow on Home, B2B, Gallery or Staff at 390px and 1440px.
- Review at `http://127.0.0.1:8768/` (B2B, Gallery and Staff routes also available).
  The owner approved publishing after reviewing the local fixes.

## Manual step after publication

Open `https://taraforge3d.in/staff/` directly in **each staff browser/profile**, turn
staff testing on, then open the website. Reload other already-open website tabs.
Repeat for the www origin if used. Doing this on localhost does not opt out the
production origin. Clearing storage/private windows/new devices require repeating
it. This does not remove historical events or justify subtracting exactly three
WhatsApp clicks from the 9 December reports; no email checks were reported.

## Remaining attribution dependency

See [the private-workflow handoff](website-outcome-attribution-handoff.md). The
private quote pilot lacks a website-reference matching field and verified outcome
history. Its existing `requests.source` stores a model-file path and must not be
repurposed. Agree the matching workflow and private ingestion/retention contract
before generating references or capturing attribution identifiers in the browser.
Clicks remain contact intent; no verified enquiries, quotes or orders are invented.
