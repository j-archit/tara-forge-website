import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { createHash } from "node:crypto";

// Approved UI fingerprints from main at 310debf. Metadata declarations are
// excluded so search-only edits cannot require approving new rendered copy.
// Managed documents stay editable; homepage/footer checks are maintained separately.
// The two gallery fingerprints include the intentional project-modal preview.
// Includes business links, responsive images and proposed loading/no-file copy updates.
const approved = {
  "src/app/services/ServicesClient.tsx": "6a4badbf2f300a5ce6628c92fb014edabf4d3dfd7d2144a63ef2e58e2f1bbf81",
  "src/app/gallery/GalleryClient.tsx": "325efa15999f306ac5b3907e1c3506cb8c4ad308e7fb7fce9a168ffefc205439",
  "src/app/gallery/GalleryCard.tsx": "af34d0875529391889a6508ce979021541713ec019e9fde99ecde1e1c36be8b9",
  "src/app/team/TeamClient.tsx": "3f4a06a23f62a1ffaa029eac8cb6a7b52c651f47b251a133d4b46a7136d99a59",
  "src/app/shipping-returns/page.tsx": "1eac0c590e4681db34837b364ee653d67d6dee1ad024a764414123de3af7c065",
  "src/app/quote/page.tsx": "e85912950bb34b0323f83dfb2ed334b6ffa94262249e91e9528f889fee40dd45",
  "src/app/HeroTransformation.tsx": "c63a0b6f6b125e348f8d915807d78eb6cd41a3819fd79999aaac3b6505ddca5d",
  "src/lib/animations.ts": "2600a9aa71cce5ef8c996e6b2cb81c2af81ca26355a8c4460eb77989d2f7086c",
  "src/components/ManualIntake.tsx": "301d9077fce30f771415f595702e9ae0962520d3b96cd36018fa808263fc92f6",
};

test("SEO changes retain approved page copy, gallery controls and quote overlay", () => {
  for (const [path, hash] of Object.entries(approved)) {
    const source = readFileSync(path, "utf8").replace(/\r\n/g, "\n")
      .replace(/\nexport const metadata: Metadata = createPageMetadata\([\s\S]*?\n\);\n/, "\n");
    assert.equal(createHash("sha256").update(source).digest("hex"), hash, path);
  }
});
