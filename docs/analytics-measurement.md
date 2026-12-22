# Website measurement

## Collection boundary

The production tag runs only on HTTPS `taraforge3d.in` or `www.taraforge3d.in`.
Localhost, IP previews, staging domains and browser automation (`navigator.webdriver`)
do not load Google Analytics or send custom events to the production property.

For manual testing on the public site, staff can opt their browser out before
reloading the page:

```js
localStorage.setItem("taraforge.analytics.disabled", "true");
location.reload();
```

To resume collection, remove that key and reload. This is a per-browser choice;
it does not remove historical events. Historical reviews must continue to use
the production hostname filter.

## Page views

Google's initial `config` sends the initial page view. GA4 enhanced measurement
tracks subsequent browser-history changes. The stream's settings were read and
confirmed on 28 October 2026: `streamEnabled` and `pageChangesEnabled` are true.

There are no manual route-change `config` or `page_view` calls. Do not add a
second page-view implementation without first changing and validating the GA4
enhanced-measurement settings. Google queues commands while its network script
loads, and interaction listeners mount after that queue is initialized.

## Contact intent only

The active customer path is email or WhatsApp. The upload form stays inactive.
Confirmed enquiries are not currently recorded; this is an explicit scope choice.

| Event | Trigger | Interpretation |
|---|---|---|
| `contact_email_click` | A public email link is activated | Intent to compose an email, not proof it was sent |
| `contact_whatsapp_click` | A WhatsApp link is activated | Intent to open a conversation, not proof of a message |
| `contact_email_copy` | The quote-page email is successfully copied | Contact intent, not a confirmed enquiry |

Each event includes `contact_method`, `contact_action`, `contact_placement`,
`page_path`, and a measurement version. It does not include the contact URL,
message body, phone number, copied value or customer details. Event names plus
GA4's standard page dimensions support the weekly analysis without new custom
dimensions or Analytics write access.

Do not mark these intent events as `generate_lead`, `qualify_lead`,
`close_convert_lead` or `purchase`. Existing key-event counts do not measure the
manual contact journey. Confirmed-lead and sales attribution is deferred until
there is a reliable record of received enquiries and their outcomes.

## Weekly review

The Codex review runs in the existing analytics chat every Monday at 10:00 AM
Asia/Calcutta. It compares complete 28-day windows ending at least three days
before the run, with a separate data-quality check after the fix.

Check production/local hostname separation, page-view and landing-page coverage,
search acquisition and the three contact-intent events. Do not describe an intent
rate as a lead conversion rate. Distinguish the pre-fix baseline from post-fix
collection because measurement changes affect comparisons.

The local computer and Codex app must be available for local MCP connections.
The current Google OAuth app's External/Testing authorizations expire after seven
days. Persistent authentication is still pending. A dedicated service account
with property access can support unattended reviews without publishing the OAuth
consent app. Keep any downloaded credential JSON outside this website repository.
Report authentication failures instead of silently using old data.

## Staff testing utility (December 2026)

Open `https://taraforge3d.in/staff/` **directly** before testing the published site.
Select **Turn staff testing on**, then **Open website**. The switch saves the
existing `taraforge.analytics.disabled=true` browser setting and reloads the tab.
The utility is excluded from tag bootstrap and is noindex and absent from the
public navigation/sitemap. It is a convenience control, not an authenticated admin
page: it changes only this browser's collection preference.

Reload any other already-open site tabs. Repeat on each browser/profile/device
used by staff (including Purva's). The setting belongs to the current origin;
repeat on `www.taraforge3d.in` if that hostname is also used. Private windows, cleared site storage and new
devices need their own opt-out. To resume collection deliberately, return directly
to `/staff/`, turn testing off, and reopen the site. Blocked storage fails closed;
use the local preview if the setting cannot be saved. A tag loaded before visiting
the utility cannot be retroactively removed from history, which is why the direct
entry and reload steps matter. No GA filters or Google permissions are changed.

The 9 December checks cannot be reconstructed event-by-event. The owner reports at
most three WhatsApp checks and no email checks; do not subtract exactly three or
attribute the seven email events to those tests. This workflow prevents future
known staff testing; it does not repair historical data.

Measurement version `2026-12-15` distinguishes this collection change once published.
Contact clicks now bypass the generic text heatmap, and CTA destinations are
reduced to `contact:email` or `contact:whatsapp`. Phone numbers, email addresses,
prefilled messages and contact URLs must not appear in any event payload.

## Local collection regression checks

The browser analytics safeguards tests serve the production build at the production
origin through a local route handler, substitute the Google tag with a no-transport
stub, and block Google Analytics collection requests. They exercise a mobile B2B
initial load, client navigation and browser Back/Forward. Assertions check one
initial `js`/`config` pair, automatic initial page-view configuration, custom-event
ordering, and the absence of competing application-owned `page_view` calls.

These checks verify our initialization and exclusion boundaries. They do **not**
simulate Google's enhanced measurement or establish that GA received a page view.
A missing page view in aggregate reports alone does not establish an application
bug; blocked requests, browser lifecycle and GA-owned history processing remain
outside this stub's observations. Keep automatic enhanced measurement as the owner
until an independent, reproducible defect warrants a different implementation.

## Upload form events

The upload form is inactive. If it is activated, `file_upload` carries only the
file type (`stl`, `step`, `stp`, `3mf`) and size, and `form_error` carries only a
fixed code. Never send file names, field values or raw error text to Analytics.

## Section views and engagement time (22 December 2026)

Measurement version `2026-12-22` counts `section_view` when a section crosses the
middle of the viewport. Earlier versions needed half of the section to be visible
at once, which sections taller than two phone screens could never reach. Expect
section-view counts to rise at this version; do not compare them across it.

The custom `time_on_page` event, sent every 15 seconds, has been removed. Use GA4's
own engagement time instead. `learn_more_service` CTA clicks now record the link
destination rather than the service name.
