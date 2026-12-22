// Generate static responsive variants without modifying the source artwork.
import sharp from "sharp";
import { mkdir, readFile, writeFile } from "node:fs/promises";
import { fileURLToPath } from "node:url";

const root = new URL("../", import.meta.url);
const destination = new URL("public/images/performance/", root);
await mkdir(destination, { recursive: true });
const images = [
  ["sith-lord-model-generated.png", "hero-model", [400, 640, 941]],
  ["sith-lord-print-hero.png", "hero-print", [375]],
  ["b2b/bcc-bag-tag-cutout.webp", "bcc-bag-tag", [256, 320, 384]],
  ["b2b/bcc-bag-tag-photo.webp", "bcc-bag-tag-photo", [320, 480]],
  ["archit-portrait.webp", "archit-portrait", [256, 400, 640]],
];
const previous = JSON.parse(await readFile(new URL("src/data/gallery-performance-images.json", root), "utf8"));
const gallery = JSON.parse(await readFile(new URL("content/gallery.json", root), "utf8"));
const sources = [...new Set(gallery.items.filter(item => item.published).flatMap(item => (item.presentation?.photos || (item.image ? [item.image] : [])).map(photo => photo.src)))];
const galleryPreviews = [];
for (const source of sources) {
  if (!/^\/images\/content\/[a-f0-9]{64}\.webp$/.test(source)) throw new Error("Expected managed gallery asset");
  const { width } = await sharp(fileURLToPath(new URL("public" + source, root))).metadata();
  galleryPreviews.push({ source, name: previous.find(item => item.source === source)?.name || "gallery-" + source.split("/").at(-1).slice(0, -5), widths: [128, 256, 320, 480, 640, 800].filter(size => size < width), originalWidth: width });
}
await writeFile(new URL("src/data/gallery-performance-images.json", root), JSON.stringify(galleryPreviews, null, 2) + "\n");
for (const preview of galleryPreviews) images.push([preview.source.replace("/images/", ""), preview.name, preview.widths]);
for (const [source, name, widths] of images) {
  for (const width of widths) {
    const output = new URL(name + "-" + width + ".webp", destination);
    const result = await sharp(fileURLToPath(new URL("public/images/" + source, root)))
      .resize({ width, withoutEnlargement: true })
      .webp({ quality: name === "archit-portrait" && width === 256 ? 95 : 88, alphaQuality: 100, effort: 6 })
      .toFile(fileURLToPath(output));
    console.log(name + "-" + width + ".webp: " + result.size + " bytes");
  }
}
// The Team portrait is that page's largest image; AVIF keeps it small on phones.
for (const width of [256, 400, 640]) {
  const result = await sharp(fileURLToPath(new URL("public/images/archit-portrait.webp", root)))
    .resize({ width, withoutEnlargement: true })
    .avif({ quality: 55, effort: 9 })
    .toFile(fileURLToPath(new URL("archit-portrait-" + width + ".avif", destination)));
  console.log("archit-portrait-" + width + ".avif: " + result.size + " bytes");
}
