import { test, expect } from "@playwright/test";
import { mkdir } from "node:fs/promises";

test("homepage uses its local Archivo font rather than a fallback", async ({ page }) => {
  await page.goto("/");
  await page.evaluate(() => document.fonts.ready);
  expect(await page.evaluate(() => [...document.fonts].some(font => font.family === "Archivo" && font.style === "normal" && font.status === "loaded"))).toBe(true);
  const cdp = await page.context().newCDPSession(page);
  await cdp.send("DOM.enable");
  await cdp.send("CSS.enable");
  const { root } = await cdp.send("DOM.getDocument");
  const { nodeId } = await cdp.send("DOM.querySelector", { nodeId: root.nodeId, selector: "h1" });
  const { fonts } = await cdp.send("CSS.getPlatformFontsForNode", { nodeId });
  expect(fonts.length).toBeGreaterThan(0);
  expect(fonts.every(font => font.isCustomFont && font.familyName.startsWith("Archivo"))).toBe(true);
  await cdp.detach();
});

test("hero reveal aligns the generated model and print canvases and supports keyboard and pointer control", async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto("/");
  const slider = page.getByRole("slider", { name: "Reveal finished 3D print" });
  const figure = page.getByRole("figure", { name: "Generated 3D model render compared with the finished Sith Lord print" });
  const modelLayer = page.getByTestId("hero-model-layer");
  const printLayer = page.getByTestId("hero-print-layer");
  await expect(slider).toBeVisible();
  expect((await figure.boundingBox())!.width).toBeLessThanOrEqual(340);
  await expect(slider).toHaveAttribute("aria-valuenow", "50");
  await expect(modelLayer).toHaveAttribute("style", "clip-path:polygon(0 0, 59% 0, 41% 100%, 0 100%)");
  await expect(printLayer).toHaveAttribute("style", "clip-path:polygon(59% 0, 100% 0, 100% 100%, 41% 100%)");
  const images = page.locator('img[src="/images/sith-lord-model-generated.png"], img[src="/images/sith-lord-print-hero.png"]');
  await expect(images).toHaveCount(2);
  for (const image of await images.all()) await expect(image).toHaveAttribute("fetchpriority", "high");
  await expect.poll(() => images.evaluateAll(elements => elements.every(image => (image as HTMLImageElement).currentSrc.endsWith(".webp")))).toBe(true);
  await expect(page.locator('img[src="/images/sith-lord-model-generated.png"]')).toHaveCount(1);
  await expect(page.locator('img[src="/images/sith-lord-print-hero.png"]')).toHaveCount(1);
  await expect.poll(() => images.evaluateAll(elements => elements.every(image => (image as HTMLImageElement).complete && (image as HTMLImageElement).naturalWidth > 0))).toBe(true);
  const imageBounds = await images.evaluateAll(elements => elements.map(image => {
    const { x, y, width, height } = image.getBoundingClientRect();
    return { x, y, width, height };
  }));
  expect(imageBounds[0]).toEqual(imageBounds[1]);
  await slider.focus();
  await page.keyboard.press("End");
  await expect(slider).toHaveAttribute("aria-valuenow", "100");
  await expect(modelLayer).toHaveAttribute("style", /inset\(0(?:px)? 100% 0(?:px)? 0(?:px)?\)/);
  await expect(printLayer).toHaveAttribute("style", /inset\(0(?:px)?\)/);
  await page.keyboard.press("ArrowLeft");
  await expect(slider).toHaveAttribute("aria-valuenow", "95");
  await page.keyboard.press("Home");
  await expect(slider).toHaveAttribute("aria-valuenow", "0");
  await expect(modelLayer).toHaveAttribute("style", /inset\(0(?:px)?\)/);
  await expect(printLayer).toHaveAttribute("style", /inset\(0(?:px)? 0(?:px)? 0(?:px)? 100%\)/);
  const box = await slider.boundingBox();
  expect(box).not.toBeNull();
  await page.mouse.move(box!.x + box!.width * 0.65, box!.y + box!.height * 0.5);
  await page.mouse.down();
  await page.mouse.move(box!.x + box!.width * 0.8, box!.y + box!.height * 0.5, { steps: 4 });
  await page.mouse.up();
  await expect(slider).toHaveAttribute("aria-valuenow", "80");
  if (process.env.CAPTURE_HERO_PREVIEW) {
    await mkdir("output/playwright", { recursive: true });
    await slider.focus();
    await page.keyboard.press("Home");
    await page.getByRole("heading", { name: /Your best ideas/i }).click();
    await figure.screenshot({ path: "output/playwright/hero-model-only.png" });
    await slider.focus();
    await page.keyboard.press("End");
    await page.getByRole("heading", { name: /Your best ideas/i }).click();
    await figure.screenshot({ path: "output/playwright/hero-print-only.png" });
    await slider.focus();
    await page.keyboard.press("Home");
    for (let i = 0; i < 10; i++) await page.keyboard.press("ArrowRight");
    await page.getByRole("heading", { name: /Your best ideas/i }).click();
    await figure.screenshot({ path: "output/playwright/hero-halfway.png" });
    await page.screenshot({ path: "output/playwright/hero-model-print-desktop.png" });
  }
});

test("mobile hero stays still until Play, then supports pause, dragging and resume", async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.emulateMedia({ reducedMotion: "no-preference" });
  await page.goto("/");
  const slider = page.getByRole("slider", { name: "Reveal finished 3D print" });
  await slider.scrollIntoViewIfNeeded();
  const figure = page.getByRole("figure", { name: "Generated 3D model render compared with the finished Sith Lord print" });
  expect((await figure.boundingBox())!.width).toBeLessThanOrEqual(300);
  await expect(page.getByRole("button", { name: "Play reveal animation" })).toBeVisible();
  const initial = await slider.getAttribute("aria-valuenow");
  await page.waitForTimeout(500);
  await expect(slider).toHaveAttribute("aria-valuenow", initial!);
  await page.getByRole("button", { name: "Play reveal animation" }).click();
  await expect(page.getByRole("button", { name: "Pause reveal animation" })).toBeVisible();
  const start = Number(await slider.getAttribute("aria-valuenow"));
  await expect.poll(async () => Number(await slider.getAttribute("aria-valuenow")), { timeout: 3000 }).not.toBe(start);
  const box = (await slider.boundingBox())!;
  await page.mouse.move(box.x + box.width * 0.5, box.y + box.height * 0.5);
  await page.mouse.down();
  await page.mouse.move(box.x + box.width * 0.8, box.y + box.height * 0.5);
  await page.mouse.up();
  await expect(page.getByRole("button", { name: "Play reveal animation" })).toBeVisible();
  const held = await slider.getAttribute("aria-valuenow");
  await page.waitForTimeout(400);
  await expect(slider).toHaveAttribute("aria-valuenow", held!);
  await expect(page.getByRole("button", { name: "Pause reveal animation" })).toBeVisible({ timeout: 4000 });
  const resumed = Number(await slider.getAttribute("aria-valuenow"));
  await expect.poll(async () => Number(await slider.getAttribute("aria-valuenow")), { timeout: 3000 }).not.toBe(resumed);
  await page.getByRole("button", { name: "Pause reveal animation" }).click();
  const stopped = await slider.getAttribute("aria-valuenow");
  await page.waitForTimeout(200);
  await expect(slider).toHaveAttribute("aria-valuenow", stopped!);
  // Keyboard input must continue from the actual animated position, not its initial value.
  await slider.focus();
  await page.keyboard.press("ArrowRight");
  await expect(slider).toHaveAttribute("aria-valuenow", String(Math.min(100, Number(stopped) + 5)));
  await expect.poll(() => page.evaluate(() => document.documentElement.scrollWidth - innerWidth)).toBeLessThanOrEqual(1);
  if (process.env.CAPTURE_HERO_PREVIEW) {
    await slider.focus();
    await page.keyboard.press("Home");
    for (let i = 0; i < 11; i++) await page.keyboard.press("ArrowRight");
    await page.locator("#hero-transform-hint").click();
    await page.setViewportSize({ width: 390, height: 1700 });
    await page.evaluate(() => scrollTo(0, 0));
    await mkdir("output/playwright", { recursive: true });
    await page.screenshot({ path: "output/playwright/hero-model-print-mobile.png" });
  }
});

test("desktop hero retains its automatic comparison when motion is allowed", async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.emulateMedia({ reducedMotion: "no-preference" });
  await page.goto("/");
  const slider = page.getByRole("slider", { name: "Reveal finished 3D print" });
  await slider.scrollIntoViewIfNeeded();
  await expect(page.getByRole("button", { name: "Pause reveal animation" })).toBeVisible();
  const initial = await slider.getAttribute("aria-valuenow");
  await expect.poll(() => slider.getAttribute("aria-valuenow")).not.toBe(initial);
});

test("initial homepage copy and quote contact options remain painted without JavaScript", async ({ browser, baseURL }) => {
  const context = await browser.newContext({ baseURL, javaScriptEnabled: false, viewport: { width: 390, height: 844 } });
  const page = await context.newPage();
  const opacityThroughAncestors = async (locator: ReturnType<typeof page.getByRole>) => locator.evaluate(element => {
    let opacity = 1;
    for (let current: Element | null = element; current; current = current.parentElement) opacity *= Number(getComputedStyle(current).opacity);
    return opacity;
  });
  await page.goto("/");
  expect(await opacityThroughAncestors(page.getByRole("heading", { level: 1 }))).toBe(1);
  await expect(page.getByRole("link", { name: /Get a quote.*Files or ideas welcome/ })).toBeVisible();
  await page.goto("/quote/");
  expect(await opacityThroughAncestors(page.getByRole("heading", { name: /Request a Quote/i }))).toBe(1);
  await expect(page.getByRole("link", { name: "WhatsApp Us", exact: true })).toHaveAttribute("href", /wa\.me/);
  await context.close();
});
