import { test, expect } from '@playwright/test';
for (const width of [390,1440]) {
  test(`nationwide copy, contact and FAQ schema agree at ${width}px`,async({page})=>{
    await page.setViewportSize({width,height:900});
    await page.goto('/');
    await expect(page.locator('footer')).toContainText('Custom 3D prints shipped across India. Based in Bangalore.');
    await expect(page.locator('footer').getByRole('link',{name:'WhatsApp: +91 79750 73865',exact:true})).toHaveAttribute('href','https://wa.me/917975073865');
    const scripts=await page.locator('script[type="application/ld+json"]').allTextContents();
    const schemas=scripts.map(text=>JSON.parse(text));
    const business=schemas.flatMap(schema=>schema['@graph']||[]).find(node=>node['@type']==='LocalBusiness');
    expect(business.areaServed).toEqual({'@type':'Country',name:'India'});
    expect(business.alternateName).toBe('Tara Forge 3D');
    expect(business.sameAs[0]).toContain('0xe3ac9a2b17788f64');
    const faqs=schemas.find(schema=>schema['@type']==='FAQPage').mainEntity;
    expect(faqs).toHaveLength(9);
    const policy=page.locator('#faq').getByRole('link',{name:'Shipping and returns policy'});
    await expect(policy).not.toBeVisible();
    for(const faq of faqs){
      const question=page.getByRole('button',{name:faq.name,exact:true});
      await question.click();
      const answer=page.locator('#'+await question.getAttribute('aria-controls'));
      await expect(answer).toBeVisible();
      await expect(answer).toContainText(faq.acceptedAnswer.text);
      if(faq.name==='Do you ship across India?'){
        await expect(policy).toBeVisible();
        await expect(policy).toHaveAttribute('href','/shipping-returns/');
      }
    }
    expect(await page.evaluate(()=>document.documentElement.scrollWidth-innerWidth)).toBeLessThanOrEqual(1);
  });
}
