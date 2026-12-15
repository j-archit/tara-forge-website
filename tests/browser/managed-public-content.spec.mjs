import { test, expect } from "@playwright/test";
import { editorFixture } from "../helpers/content-manager.mjs";
import { startFixtureWebsite } from "../helpers/public-site.mjs";
import { createStore } from "../../tools/content-manager/storage.mjs";

test("public gallery and shop render managed photos, hide drafts, retain order and handle empty collections", async ({ page }) => {
  test.setTimeout(360000);
  const fixture = await editorFixture({ website: true });
  let website;
  try {
    const store = await createStore(fixture.root);
    const image = await store.upload(fixture.png); image.alt = "Managed test print";
    const gallery = await store.load("gallery");
    gallery.document.items[0].presentation = { widthSpan: 2, heightSpan: 2, autoplay: true, photos: [
      { ...image, alt: "Managed test print", framed: false, focusX: 25, focusY: 70, zoom: 1.2, edgeFade: true },
      { ...image, alt: "Managed side view", framed: true, focusX: 50, focusY: 50, zoom: 1, edgeFade: false },
    ] };
    gallery.document.items[1].published = false;
    gallery.document.items[2].title = "<script>not HTML</script>";
    gallery.document.items[3].title = "t".repeat(120);
    gallery.document.items[3].category = "c".repeat(80);
    gallery.document.items[3].description = "x".repeat(1200);
    gallery.document.items[3].tags = Array.from({ length: 8 }, (_, i) => `${i}${"z".repeat(39)}`);
    gallery.document.items.reverse();
    await store.save("gallery", gallery.document, gallery.revision);
    const products = await store.load("products"); products.document.items[0].image = { ...image, fit: "cover" }; products.document.items[1].published = false;
    await store.save("products", products.document, products.revision);
    website = await startFixtureWebsite(fixture.root);
    await page.route(/googletagmanager|google-analytics/, route => route.abort());
    await page.goto(`${website.origin}/gallery/`);
    const photo = page.getByRole("img", { name: "Managed test print" });
    await expect(photo).toBeVisible();
    expect(await photo.evaluate(image => image.complete && image.naturalWidth > 0)).toBe(true);
    const featured = page.locator('[data-gallery-entry="one-piece-figurine"]');
    await expect(featured).toHaveClass(/lg:row-span-2/);
    await expect(photo).toHaveCSS("object-position", "25% 70%");
    await featured.getByRole("button", { name: "Next photo of One Piece Figurine" }).click();
    await expect(featured.getByRole("img", { name: "Managed side view" })).toBeVisible();
    await expect(featured.getByRole("button", { name: "Show photo 2 of One Piece Figurine" })).toHaveAttribute("aria-pressed", "true");
    await page.mouse.move(0, 0);
    await page.waitForTimeout(5200);
    await expect(featured.getByRole("img", { name: "Managed side view" })).toBeVisible();
    await page.evaluate(() => { if (document.activeElement instanceof HTMLElement) document.activeElement.blur(); });
    await expect(featured.getByRole("img", { name: "Managed test print" })).toBeVisible({ timeout: 7000 });
    await expect(page.getByRole("heading", { name: "Mechanical Gear Assembly" })).toHaveCount(0);
    await expect(page.locator("[data-gallery-entry] h2").first()).toHaveText("Ergonomic Mouse Shell");
    await expect(page.getByRole("heading", { name: "<script>not HTML</script>" })).toBeVisible();
    const longCard = page.locator('[data-gallery-entry="architectural-scaled-model"]');
    expect(await longCard.evaluate(card => card.scrollHeight - card.clientHeight)).toBeLessThanOrEqual(1);
    await page.setViewportSize({ width: 390, height: 844 });
    expect(await page.evaluate(() => document.documentElement.scrollWidth - innerWidth)).toBeLessThanOrEqual(1);
    expect(await longCard.evaluate(card => card.scrollHeight - card.clientHeight)).toBeLessThanOrEqual(1);
    await page.goto(`${website.origin}/shop/`);
    await expect(page.getByRole("img", { name: "Managed test print" })).toBeVisible();
    const shopPhotoBox = await page.getByRole("img", { name: "Managed test print" }).boundingBox();
    expect(shopPhotoBox.width / shopPhotoBox.height).toBeCloseTo(1, 1);
    await expect(page.locator("article")).toHaveCount(5);
    await expect(page.getByRole("heading", { name: "Celestial Planter" })).toHaveCount(0);
    for (const collection of ["gallery", "products"]) {
      const loaded = await store.load(collection);
      await store.save(collection, { schemaVersion: 1, items: [] }, loaded.revision);
      expect((await store.load(collection)).document.items).toHaveLength(0);
    }
    // A real development preview recompiles asynchronously after filesystem saves.
    for (const [path, message] of [["gallery", "New projects will be shared here soon."], ["shop", "New products will be shared here soon."]]) {
      await expect.poll(async () => {
        const response = await page.goto(`${website.origin}/${path}/`);
        return response?.status() === 200 && await page.getByText(message).count() === 1;
      }, { timeout: 45000, intervals: [500, 1000, 2000] }).toBe(true);
      await expect(page.getByText(message)).toBeVisible();
    }
  } finally { try { if (website) await website.close(); } finally { await fixture.cleanup(); } }
});
