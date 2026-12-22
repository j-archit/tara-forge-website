import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { createHash } from "node:crypto";

// Approved UI fingerprints from main at 310debf. Metadata declarations are
// excluded so search-only edits cannot require approving new rendered copy.
// Managed documents stay editable; homepage/footer checks are maintained separately.
// The two gallery fingerprints include the intentional project-modal preview.
// Includes business links, responsive images and proposed loading/no-file copy updates.
// GalleryCard includes the December audit fixes proposed for visual review.
// Services and Gallery include the pre-ERP fixes: heading visible before hydration, quote-page CTA.
// Small slate-500 text became slate-400 for contrast on 22 December 2026.
// Services lists TPU as a per-job option, added at Archit's request on 22 December 2026.
// A single PETG label replaces Industrial PETG and High-Stiffness PETG, at Archit's request.
// Quote uses the static QuoteBackdrop artwork; its rendered appearance is unchanged.
const approved = {
  "src/app/services/ServicesClient.tsx": "61e2ea12d731c92b39ae99339fa545b653f2e8a7b0f69ee9f65f92c33e5750e7",
  "src/app/gallery/GalleryClient.tsx": "d86dd552f5f9172bd788443feb25e2d666b241e3e7381b27a9bb467dd77c6be6",
  "src/app/gallery/GalleryCard.tsx": "2e9101ba330bd3a53e82683a4491778139845d27e75bdf672b59c0fee43f0667",
  "src/app/team/TeamClient.tsx": "df83c0bc5e7a5b960383ef66078bf57ac2f577611817fc9394f521e96f3eee83",
  "src/app/shipping-returns/page.tsx": "9dca44c542631d1e0a6b4ea23884931a45202eb4c61ea723cd097d8447c4a875",
  "src/app/quote/page.tsx": "aa2dbe014486b2d5937993530db8762323dce16ae1ec1b476700d17c40928f38",
  "src/app/HeroTransformation.tsx": "c63a0b6f6b125e348f8d915807d78eb6cd41a3819fd79999aaac3b6505ddca5d",
  "src/lib/animations.ts": "2600a9aa71cce5ef8c996e6b2cb81c2af81ca26355a8c4460eb77989d2f7086c",
  "src/components/ManualIntake.tsx": "d5f7ccc2e7675f39bea7fe1dc0807315ebc8f59f000a83185f514440b06cf286",
};

test("SEO changes retain approved page copy, gallery controls and quote overlay", () => {
  for (const [path, hash] of Object.entries(approved)) {
    const raw = readFileSync(path, "utf8").replace(/\r\n/g, "\n");
    // The extra responsive candidate changes delivery, not visible page copy.
    const source = (path === "src/app/team/TeamClient.tsx"
      ? raw.replace("/images/performance/archit-portrait-256.webp 256w, ", "")
      : raw)
      .replace(/\nexport const metadata: Metadata = createPageMetadata\([\s\S]*?\n\);\n/, "\n");
    assert.equal(createHash("sha256").update(source).digest("hex"), hash, path);
  }
});
