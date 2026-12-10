import { test, expect } from '@playwright/test';
test('keyboard skip link reaches the page and Escape restores mobile menu focus', async ({page}) => {
  await page.setViewportSize({width:390,height:844});
  await page.goto('/gallery/');
  await page.keyboard.press('Tab');
  await expect(page.getByRole('link',{name:'Skip to content'})).toBeFocused();
  await page.keyboard.press('Enter');
  await expect(page.locator('#main-content')).toBeFocused();
  const toggle = page.getByRole('button',{name:'Toggle navigation'});
  await toggle.click();
  await expect(toggle).toHaveAttribute('aria-expanded','true');
  await page.keyboard.press('Escape');
  await expect(toggle).toHaveAttribute('aria-expanded','false');
  await expect(toggle).toBeFocused();
});
test('gallery uses responsive previews and small modal thumbnails', async ({page}) => {
  await page.setViewportSize({width:390,height:844});
  await page.goto('/gallery/');
  const card = page.locator('[data-gallery-entry]').first();
  await expect(card.locator('picture source')).toHaveAttribute('srcset', /480.webp/);
  await card.getByRole('button',{name:/View photos and details/}).click();
  const dialog = page.getByRole('dialog');
  const thumbs = dialog.locator('button img');
  for (const img of await thumbs.all()) await expect(img).toHaveAttribute('src', /128.webp/);
});
test('testimonials stop advancing while a keyboard control has focus', async ({page}) => {
  await page.goto('/gallery/');
  const control = page.getByRole('button',{name:'Go to testimonial 1'});
  await control.scrollIntoViewIfNeeded();
  await control.focus();
  await page.waitForTimeout(1000);
  const track = page.locator('div[style*="gap:"]').filter({has:page.getByText('u/ypiyush22',{exact:true})}).last();
  const before = await track.getAttribute('style');
  await page.waitForTimeout(4500);
  expect(await track.getAttribute('style')).toBe(before);
});
for (const route of ['/', '/services/', '/b2b/', '/b2b/terms/', '/gallery/', '/team/', '/quote/', '/shipping-returns/', '/shop/']) {
  test(`skip link has one focusable target after navigation on ${route}`, async ({page}) => {
    await page.goto(route);
    const target=page.locator('#main-content');
    await expect(target).toHaveCount(1);
    await page.keyboard.press('Tab');
    await page.keyboard.press('Enter');
    await expect(target).toBeFocused();
    await page.keyboard.press('Tab');
    await expect(page.locator('header nav a:focus')).toHaveCount(0);
  });
}
test('mobile menu dismisses on outside click',async({page})=>{
  await page.setViewportSize({width:390,height:844});
  await page.goto('/gallery/');
  const toggle=page.getByRole('button',{name:'Toggle navigation'});
  await toggle.click();
  await expect(toggle).toHaveAttribute('aria-expanded','true');
  // Use visible header padding outside both the menu and its toggle.
  // A forced offscreen footer click can land under the sticky menu in CI.
  await page.locator('header').first().click({position:{x:4,y:4}});
  await expect(toggle).toHaveAttribute('aria-expanded','false');
});
test('testimonials pause offscreen and in a hidden tab, then resume visibly',async({page})=>{
  await page.goto('/gallery/');
  const dot=page.getByRole('button',{name:'Go to testimonial 1'});
  const track=page.locator('div[style*="gap:"]').filter({has:page.getByText('u/ypiyush22',{exact:true})}).last();
  await page.mouse.move(0,0);
  await page.waitForTimeout(1000);
  let before=await track.getAttribute('style');
  await page.waitForTimeout(4500);
  expect(await track.getAttribute('style')).toBe(before);
  await dot.scrollIntoViewIfNeeded();
  await page.evaluate(()=>{Object.defineProperty(document,'hidden',{configurable:true,value:true});document.dispatchEvent(new Event('visibilitychange'));});
  await page.waitForTimeout(1000);
  before=await track.getAttribute('style');
  await page.waitForTimeout(4500);
  expect(await track.getAttribute('style')).toBe(before);
  await page.evaluate(()=>{Object.defineProperty(document,'hidden',{configurable:true,value:false});document.dispatchEvent(new Event('visibilitychange'));});
  await expect.poll(()=>track.getAttribute('style'),{timeout:7000}).not.toBe(before);
});
