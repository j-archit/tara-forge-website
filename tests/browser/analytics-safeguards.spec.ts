import { expect, test, type Page } from "@playwright/test";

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
