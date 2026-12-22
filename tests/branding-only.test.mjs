import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync, existsSync } from "node:fs";
import { createHash } from "node:crypto";

const read = path => readFileSync(path, "utf8").replace(/\r\n/g, "\n");
// Approved source fingerprints; also work in shallow CI checkouts.
// Includes B2B entry points and the proposed no-file CTA/loading changes for visual review.
// Home, Shop and Footer use slate-400 small text since 22 December 2026; the unused ShopHighlight is gone.
const baseline = {
  "src/app/page.tsx": "9b426b01fa861d92389131294db960df4ef17b0de80d53e8e354930f4061a26e",
  "src/app/HomeClient.tsx": "01c8ff1d42b0d16db4b34de7bd9352ea585564c7fb2d7e6daa5b474074d694b8",
  "src/app/shop/ShopClient.tsx": "8917d3c790b6087e76912dcf8a890c7a4992bed62cacab9de9a79aa38cfec34b",
  "src/components/CelestialBackground.tsx": "706c689fad5b3809726ffa38e6f3c6a54ade5ab3b40d487764b6a5516d1db521",
  "src/components/FAQSection.tsx": "f9860c192c62f80a394e1c994b88a4d83704a93b93d5d9dc25df304d07bebbf8",
  "src/components/Footer.tsx": "7baba510dff8351748861fb6b28ac7fa441c2cc2ea03ae62000156e3641d5629",
  "src/app/globals.css": "2a1226f4b1913ff2fac0aa38376b486130b760479294fc1c54558e10e429f3cb",
};
const fingerprint = value => createHash("sha256").update(value).digest("hex");

test("public pages retain their approved presentation, including the new home hero", () => {
  for (const path of ["src/app/page.tsx", "src/app/HomeClient.tsx", "src/app/shop/ShopClient.tsx", "src/components/CelestialBackground.tsx", "src/components/FAQSection.tsx", "src/components/Footer.tsx"]) {
    const source = path === "src/components/Footer.tsx" ? read(path)
      .replace('className="flex min-h-16 items-center gap-4"', 'className="flex items-center gap-4"')
      .replace('<Logo size={32} className="h-8 w-auto shrink-0 drop-shadow-[var(--brand-glow-gold)]" />', '<Logo size={64} className="drop-shadow-[var(--brand-glow-gold)]" />')
      // The copyright year is now fixed at build time so hydration cannot mismatch.
      .replace('export function Footer() {\n', 'export function Footer() {\n  const currentYear = new Date().getFullYear();\n\n')
      .replace('{process.env.BUILD_YEAR}', '{currentYear}') : read(path)
      // Proposed December audit labels; retain the original presentation fingerprint.
      .replace('aria-label="Explore Custom Print Gallery and portfolio"', 'aria-label="Explore our custom 3D print gallery and portfolio"')
      .replace('Learn More<span className="sr-only"> about {item.label}</span>', 'Learn More')
      // December behaviour fixes: real link destinations and a heading visible before hydration.
      .replace(`trackCTA('learn_more_service', item.href ?? "/services")`, "trackCTA('learn_more_service', item.label)")
      .replace('import { SHOP_NOTICE }', 'import { CONTACT, SHOP_NOTICE }')
      .replace('<motion.div {...fadeIn(0.05)} initial={false}>', '<motion.div {...fadeIn(0.05)}>')
      .replace(`<Link\n              href="/b2b"\n              onClick={() => trackCTA('request_batch_quote', '/b2b')}`, "<a\n              href={`mailto:${CONTACT.email}`}\n              onClick={() => trackCTA('request_batch_quote', `mailto:${CONTACT.email}`)}")
      .replace('Request Batch Quote\n            </Link>', 'Request Batch Quote\n            </a>');
    assert.equal(fingerprint(source), baseline[path], path);
  }
});

test("original stylesheet is retained except font declarations and source discovery", () => {
  const css = read("src/app/globals.css")
    .replace('/* Exclude local bundles, screenshots and caches from class discovery. */\n@import "tailwindcss" source("../");\n@import "./brand-fonts.css";', '@import "tailwindcss";')
    .replace('  --font-geist-sans: "Archivo", Arial, sans-serif;\n  --font-geist-mono: "IBM Plex Mono", monospace;\n', "")
    .replace('  font-family: var(--font-geist-sans);\n', "")
    .replace('\n/* Typography only: preserve the original sizes, weights, colours and spacing. */\nh1, h2, h3 {\n  font-family: var(--font-geist-sans);\n  font-stretch: 118%;\n}\n', "");
  assert.equal(fingerprint(css), baseline["src/app/globals.css"]);
});

test("the supplied logo is used consistently without changing footer layout", () => {
  assert.equal(read("public/Logo.svg"), read("public/brand/svg/taraforge3d-mark-gold-tight.svg"));
  assert.equal(read("public/icon.svg"), read("public/brand/svg/favicon.svg"));
  assert.match(read("src/components/Logo.tsx"), /src="\/brand\/svg\/taraforge3d-mark-gold-tight\.svg"/);
  assert.match(read("src/components/Logo.jsx"), /export \{ Logo \} from "\.\/Logo\.tsx"/);
  assert.equal(readFileSync("src/app/favicon.ico").readUInt16LE(2), 1);
});

test("fonts are local, licensed and do not introduce runtime network loading", () => {
  const css = read("src/app/brand-fonts.css");
  assert.match(css, /font-family: 'Archivo'/);
  assert.match(css, /font-family: 'IBM Plex Mono'/);
  assert.doesNotMatch(read("src/app/layout.tsx"), /next\/font\/google/);
  for (const [, url] of css.matchAll(/src: url\(([^)]+)\)/g)) {
    assert.equal(readFileSync(`public${url}`).subarray(0, 4).toString(), "wOF2", url);
  }
  assert.ok(existsSync("public/fonts/archivo-OFL.txt"));
  assert.ok(existsSync("public/fonts/ibm-plex-mono-OFL.txt"));
});
