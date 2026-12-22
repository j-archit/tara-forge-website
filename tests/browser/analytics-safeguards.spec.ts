import { devices, expect, test, type Page } from "@playwright/test";

async function productionPreview(page: Page) {
  // All production-origin pages come from the local build. Google's transport is never loaded.
  await page.route("https://taraforge3d.in/**", async route => {
    const url = new URL(route.request().url());
    const response = await page.request.get(`http://127.0.0.1:8766${url.pathname}${url.search}`);
    await route.fulfill({ response });
  });
  await page.route("https://www.googletagmanager.com/**", route => route.fulfill({ contentType: "text/javascript", body: "/* no transport */" }));
  await page.route(/https:\/\/[^/]*google-analytics\.com\//, route => route.abort());
  await page.addInitScript(() => {
    Object.defineProperty(navigator, "webdriver", { configurable: true, get: () => false });
    document.addEventListener("click", event => {
      if ((event.target as Element | null)?.closest('a[href^="mailto:"], a[href^="https://wa.me/"]')) event.preventDefault();
    }, true);
  });
}

test("staff switch persists, prevents bootstrap and can explicitly restore public measurement", async ({ page }) => {
  await productionPreview(page);
  await page.goto("https://taraforge3d.in/staff/");
  await expect(page.getByRole("status")).toContainText("Staff testing is OFF");
  await expect(page.locator('meta[name="robots"]')).toHaveAttribute("content", /noindex/);
  expect(await page.evaluate(() => typeof window.gtag)).toBe("undefined");
  await page.getByRole("button", { name: "Turn staff testing on", exact: true }).click();
  await expect(page.getByRole("status")).toContainText("Staff testing is ON");
  expect(await page.evaluate(() => localStorage.getItem("taraforge.analytics.disabled"))).toBe("true");
  await page.getByRole("link", { name: "Open website", exact: true }).click();
  await expect(page.getByRole("heading", { level: 1 })).toBeVisible();
  await expect(page.locator('script[src*="googletagmanager.com"]')).toHaveCount(0);
  expect(await page.evaluate(() => typeof window.gtag)).toBe("undefined");
  await page.goto("https://taraforge3d.in/staff/");
  await page.getByRole("button", { name: "Turn staff testing off", exact: true }).click();
  await expect(page.getByRole("status")).toContainText("Staff testing is OFF");
  await page.getByRole("link", { name: "Open website", exact: true }).click();
  await page.waitForFunction(() => typeof window.gtag === "function");
});

test("blocked staff storage stays safe and reports the failure", async ({ page }) => {
  await productionPreview(page);
  await page.addInitScript(() => {
    Object.defineProperty(window, "localStorage", { get() { throw new Error("Blocked storage"); } });
  });
  await page.goto("https://taraforge3d.in/staff/");
  await expect(page.getByRole("status")).toContainText("Browser storage is unavailable");
  await page.getByRole("button", { name: "Turn staff testing on", exact: true }).click();
  await expect(page.locator("#staff-storage-error")).toContainText("Could not save");
  expect(await page.evaluate(() => typeof window.gtag)).toBe("undefined");
});

test("contact clicks do not send visible email, phone or message text through any analytics event", async ({ page }) => {
  await productionPreview(page);
  await page.goto("https://taraforge3d.in/quote/");
  await page.waitForFunction(() => typeof window.gtag === "function");
  const links = page.locator('a[href^="mailto:"], a[href^="https://wa.me/"]');
  const privateValues = await links.evaluateAll(anchors => anchors.flatMap(anchor => {
    const href = anchor.getAttribute("href") || "";
    return [href, anchor.textContent?.trim() || ""].filter(value => value.includes("@") || /\d{5}/.test(value));
  }));
  for (const link of await links.all()) await link.click();
  const events = await page.evaluate(() => ((window as unknown as { dataLayer: ArrayLike<unknown>[] }).dataLayer || [])
    .map(command => Array.from(command)).filter(command => command[0] === "event"));
  expect(events.filter(command => String(command[1]).startsWith("contact_"))).toHaveLength(await links.count());
  for (const value of privateValues) expect(JSON.stringify(events)).not.toContain(value);
  expect(JSON.stringify(events)).not.toMatch(/mailto:|wa\.me|7975073865/);
  expect(events.filter(command => command[1] === "click_heatmap")).toHaveLength(0);
});

test("gallery and home accessible names include their visible labels", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto("/gallery/");
  for (const card of await page.locator("[data-gallery-entry]").all()) {
    await expect(card.getByRole("heading", { level: 2 })).toHaveCount(1);
    await expect(card.getByRole("button", { name: /^View project:/ })).toHaveCount(1);
  }
  const brand = page.locator('header a[href="/"]').filter({ has: page.locator('img') });
  await expect(brand).toHaveAccessibleName(new RegExp((await brand.innerText()).replace(/\s+/g, ".*"), "i"));
  await page.goto("/");
  await expect(page.locator('#services').getByRole('link', { name: /^Learn More about / })).toHaveCount(4);
  await expect(page.locator('[data-track="hero_secondary_cta"]')).toHaveAccessibleName(/^Explore Custom Print Gallery/);
});

// Checks the application boundary only: the stub does not implement Google's
// enhanced measurement and cannot establish receipt of a GA-owned page_view.
test.describe('mobile production boundary', () => {
  const { userAgent, viewport, deviceScaleFactor, isMobile, hasTouch } = devices['Pixel 7'];
  test.use({ userAgent, viewport, deviceScaleFactor, isMobile, hasTouch });
  test('mobile B2B initial load and history navigation initialize one config before custom events', async ({ page }) => {
    await productionPreview(page);
    await page.goto('https://taraforge3d.in/b2b/');
    // Reading a section supplies the first custom event; there is no timed heartbeat.
    await page.locator('#b2b-offerings').evaluate(section => section.scrollIntoView({ block: 'center' }));
    const initialQueue = await page.waitForFunction(() => {
      const queue = (window as unknown as { dataLayer?: ArrayLike<unknown>[] }).dataLayer;
      return queue?.some(command => Array.from(command)[0] === 'event') ? queue : null;
    });

    async function expectAnalyticsAt(path: string) {
      await expect(page).toHaveURL(`https://taraforge3d.in${path}`);
      const commands = await page.evaluate(queue => {
        const current = (window as unknown as { dataLayer?: ArrayLike<unknown>[] }).dataLayer;
        if (current !== queue) throw new Error('Navigation replaced the initial analytics queue');
        return queue.map(command => Array.from(command));
      }, initialQueue);
      const config = commands.filter(command => command[0] === 'config');
      expect(config).toHaveLength(1);
      expect(config[0][2]).toMatchObject({ send_page_view: true });
      expect(commands.filter(command => command[0] === 'js')).toHaveLength(1);
      const configIndex = commands.indexOf(config[0]);
      expect(commands.findIndex(command => command[0] === 'js')).toBeLessThan(configIndex);
      const events = commands.filter(command => command[0] === 'event');
      expect(events.length).toBeGreaterThan(0);
      expect(events.every(event => commands.indexOf(event) > configIndex)).toBe(true);
      expect(events.some(event => event[1] === 'page_view')).toBe(false);
    }

    await expectAnalyticsAt('/b2b/');
    await page.locator('header a[href="/"]').first().click();
    await expectAnalyticsAt('/');
    await page.goBack();
    await expectAnalyticsAt('/b2b/');
    await page.goForward();
    await expectAnalyticsAt('/');
  });

});

for (const [dpr, candidate] of [[1, '256'], [2, '400'], [3, '640']] as const) {
  test(`team portrait selects a crisp candidate at DPR ${dpr}`, async ({ browser }) => {
    test.setTimeout(60000);
    const context = await browser.newContext({ viewport: { width: 390, height: 844 }, deviceScaleFactor: dpr });
    const page = await context.newPage();
    await page.goto('http://127.0.0.1:8766/team/');
    const portrait = page.getByAltText('Archit, founder of TaraForge3D');
    await expect(portrait).toBeVisible();
    await expect.poll(() => portrait.evaluate((img: HTMLImageElement) => img.currentSrc)).toContain(`archit-portrait-${candidate}.webp`);
    expect(await portrait.evaluate((img: HTMLImageElement) => ({ width: img.clientWidth, complete: img.complete, loaded: img.naturalWidth > 0, ratio: img.naturalWidth / img.naturalHeight }))).toMatchObject({ width: 192, complete: true, loaded: true });
    await context.close();
  });
}
