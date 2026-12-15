# Website attribution handoff — 15 December 2026

Status: integration dependency identified; no received-enquiry or order tracking
has been enabled. Contact clicks remain intent only.

## Existing boundary

The website exports static pages. The private quote pilot currently stores manual
requests/quotes without a website reference or explicit received/quoted/confirmed
outcome history. Its existing `requests.source` field contains an uploaded model
file path: **do not reuse it for acquisition source**. The Mac website checkout
also has an uncommitted `docs/attribution-pipeline-plan.md`; preserve that work.

An anonymous browser reference alone does not link a message to its recipient or
an order. There is currently no private ingestion endpoint, matching field or
operator workflow that would complete that link. This change therefore adds no
unused visitor IDs, client-side secrets, speculative attribution events or
customer-visible reference text.

## Contract needed before website capture

1. The private workflow must accept a unique `website_reference` separately from
   customer details and uploaded-file paths. Define a manual paste/match field for
   received email/WhatsApp messages and how staff recover a missing reference.
2. Define `website_attribution` with a schema version, first-touch timestamp,
   allowlisted source/medium/campaign and a coarse landing path. Keep provenance:
   observed campaign, referrer, customer-reported or unknown. Never store arbitrary
   URL queries/referrers; they can contain personal data. Agree retention/consent
   before capturing browser/client/session identifiers.
3. Preserve an outcome history with the actual received/quoted/confirmed times,
   private request/order IDs, operator and reference. Deduplicate resends and
   status changes. A click is never sufficient evidence of receipt or payment.
4. Only then add website reference generation and a channel handoff compatible
   with the agreed reference field. Email/WhatsApp bodies and customer/contact
   identifiers must stay out of GA. Test cross-channel matching, repeat visits,
   no-storage browsers, missing references and staff exclusion before launch.
5. Build the source → received enquiry → quote → confirmed order report from the
   verified private records. Keep unmatched/unknown rows visible. GA4 alone cannot
   supply this funnel. If Measurement Protocol is later chosen, use server-only
   credentials, validate its current session-attribution/time limits, and never
   backdate old orders to manufacture session attribution.

Completing this needs a coordinated private-workflow change and a decision on the
staff reference/matching process. No new backend, Google write scope or GA setting
is necessary for the independent website fixes in this review.
