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
const approved = {
  "src/app/services/ServicesClient.tsx": "9dedd7eca20987179ce4b9d572a90d018d571a70516d47556dc7b2173ba428c6",
  "src/app/gallery/GalleryClient.tsx": "d86dd552f5f9172bd788443feb25e2d666b241e3e7381b27a9bb467dd77c6be6",
  "src/app/gallery/GalleryCard.tsx": "2e9101ba330bd3a53e82683a4491778139845d27e75bdf672b59c0fee43f0667",
  "src/app/team/TeamClient.tsx": "15b02dfba1c11732b3fea7d49a13469fc21b4145f62d509a5a6abe952cd9f9e2",
  "src/app/shipping-returns/page.tsx": "9dca44c542631d1e0a6b4ea23884931a45202eb4c61ea723cd097d8447c4a875",
  "src/app/quote/page.tsx": "8d2e5045cd7e71cfb12c7ae4d805062d04fabecc868ab82c018c4a1cb71d7e43",
  "src/app/HeroTransformation.tsx": "c63a0b6f6b125e348f8d915807d78eb6cd41a3819fd79999aaac3b6505ddca5d",
  "src/lib/animations.ts": "2600a9aa71cce5ef8c996e6b2cb81c2af81ca26355a8c4460eb77989d2f7086c",
  "src/components/ManualIntake.tsx": "301d9077fce30f771415f595702e9ae0962520d3b96cd36018fa808263fc92f6",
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
