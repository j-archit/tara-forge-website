import { expect, test } from "@playwright/test";

const pages = ["/", "/services/", "/gallery/", "/quote/", "/b2b/", "/team/", "/shop/", "/shipping-returns/", "/b2b/terms/"];

test("pages hydrate cleanly after the build year has passed", async ({ page }) => {
  const errors: string[] = [];
  page.on("pageerror", error => errors.push(error.message));
  await page.clock.setFixedTime(new Date("2040-01-02T06:00:00Z"));
  for (const path of pages) {
    await page.goto(path);
    await expect(page.locator("footer")).toContainText(/© 20\d\d TaraForge3D/);
    // The menu button only responds once React has hydrated the page.
    await page.setViewportSize({ width: 390, height: 844 });
    await expect(async () => {
      await page.getByRole("button", { name: "Toggle navigation" }).click();
      await expect(page.locator("#mobile-navigation")).toBeVisible({ timeout: 500 });
    }).toPass();
  }
  expect(errors).toEqual([]);
});

test("the not-found page is readable, linked and not indexable in light mode", async ({ page }) => {
  await page.emulateMedia({ colorScheme: "light" });
  await page.goto("/404.html");
  await expect(page).toHaveTitle("Page not found | TaraForge3D");
  await expect(page.getByRole("heading", { level: 1 })).toHaveText("Page not found");
  const main = page.locator("#main-content");
  for (const [name, href] of [["Get a quote", "/quote/"], ["Home", "/"], ["Gallery", "/gallery/"]]) {
    await expect(main.getByRole("link", { name, exact: true })).toHaveAttribute("href", href);
  }
  await expect(page.locator('meta[name="robots"]')).toHaveCount(1);
  await expect(page.locator('meta[name="robots"]')).toHaveAttribute("content", /noindex/);
  await expect(page.locator('link[rel="canonical"]')).toHaveCount(0);
});

test("gallery and shop quote buttons lead to site pages", async ({ page }) => {
  await page.goto("/gallery/");
  await expect(page.getByRole("link", { name: "Get a Quote Now" })).toHaveAttribute("href", "/quote/");
  await page.goto("/shop/");
  await expect(page.getByRole("link", { name: "Request Batch Quote" })).toHaveAttribute("href", "/b2b/");
});

test.describe("without JavaScript", () => {
  test.use({ javaScriptEnabled: false });
  test("Services and Shop headings are visible in the exported page", async ({ page }) => {
    for (const path of ["/services/", "/shop/"]) {
      await page.goto(path);
      const opacity = await page.getByRole("heading", { level: 1 }).evaluate(heading => {
        let value = 1;
        for (let node: Element | null = heading; node; node = node.parentElement) value *= Number(getComputedStyle(node).opacity);
        return value;
      });
      expect(opacity, path).toBe(1);
    }
  });
});

test("tall phone sections are counted and time heartbeats are gone", async ({ page }) => {
  await page.route("https://taraforge3d.in/**", async route => {
    const url = new URL(route.request().url());
    await route.fulfill({ response: await page.request.get(`http://127.0.0.1:8766${url.pathname}${url.search}`) });
  });
  await page.route("https://www.googletagmanager.com/**", route => route.fulfill({ contentType: "text/javascript", body: "/* no transport */" }));
  await page.route(/https:\/\/[^/]*google-analytics\.com\//, route => route.abort());
  await page.addInitScript(() => Object.defineProperty(navigator, "webdriver", { configurable: true, get: () => false }));
  await page.clock.install();
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto("https://taraforge3d.in/");
  await page.waitForFunction(() => typeof window.gtag === "function");
  await page.clock.runFor(1000);
  const events = () => page.evaluate(() => ((window as unknown as { dataLayer: ArrayLike<unknown>[] }).dataLayer || [])
    .map(command => Array.from(command)).filter(command => command[0] === "event") as [string, string, Record<string, unknown>][]);
  const services = page.locator("#services");
  expect(await services.evaluate(section => section.clientHeight > window.innerHeight * 2)).toBe(true);
  await services.evaluate(section => window.scrollTo(0, section.getBoundingClientRect().top + window.scrollY));
  await expect.poll(async () => (await events()).some(event => event[1] === "section_view" && event[2].event_label === "services")).toBe(true);
  await page.clock.runFor(31000);
  expect((await events()).filter(event => event[1] === "time_on_page")).toEqual([]);
  await services.getByRole("link", { name: /^Learn More about Component batching/ }).click();
  await expect.poll(async () => (await events()).find(event => event[1] === "cta_click")?.[2].destination).toBe("/b2b");
});

test("screen readers get each testimonial once", async ({ page }) => {
  await page.goto("/gallery/");
  const quotes = page.getByText("u/ypiyush22", { exact: true });
  await expect(quotes).toHaveCount(3);
  expect(await quotes.evaluateAll(nodes => nodes.filter(node => !node.closest('[aria-hidden="true"]')).length)).toBe(1);
});

test("small grey text meets the 4.5:1 contrast guideline", async ({ page }) => {
  for (const path of pages) {
    await page.goto(path);
    // slate-500 falls just below 4.5:1 on the page background. The blurred, inert quote form is decorative.
    expect(await page.locator("p.text-slate-500, span.text-slate-500, div.text-slate-500").evaluateAll(nodes =>
      nodes.filter(node => !node.closest("[inert]")).map(node => node.textContent)), path).toEqual([]);
  }
});
