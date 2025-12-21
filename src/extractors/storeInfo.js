export async function extractStoreInfo(page) {
  try {
    const storeInfo = await page.evaluate(() => {
      const info = {};

      // Store name
      const storeName = document.querySelector('[class*="store"]  [class*="name"], .shop-name, .store-header__name');
      info.name = storeName ? storeName.textContent.trim() : '';

      // Store logo
      const storeLogo = document.querySelector('[class*="store"] img[src*="alicdn"], .shop-logo img, .store-header__logo img');
      info.logo = storeLogo ? storeLogo.src : '';

      // Company/Store IDs - try to extract from data attributes or links
      const storeLink = document.querySelector('a[href*="store/"]');
      if (storeLink) {
        const match = storeLink.href.match(/store\/(\d+)/);
        if (match) {
          info.storeNumber = parseInt(match[1], 10);
        }
      }

      // Company ID - might be in script tags or data attributes
      info.companyId = 0;

      // Top rated indicator
      const topRatedBadge = document.querySelector('[class*="top-rated"], [class*="topRated"]');
      info.isTopRated = !!topRatedBadge;

      // PayPal indicator
      const paypalIndicator = document.querySelector('[class*="paypal"], img[alt*="PayPal"]');
      info.hasPayPalAccount = !!paypalIndicator;

      // Store ratings
      const ratingText = document.body.innerText.match(/(\d+[\d,]*)\s*(?:store|shop)\s*(?:rating|review)s?/i);
      info.ratingCount = ratingText ? parseInt(ratingText[1].replace(/,/g, ''), 10) : 0;

      const ratingValue = document.body.innerText.match(/(?:store|shop)\s*rating[:\s]+(\d+\.?\d*)%?/i);
      info.rating = ratingValue ? ratingValue[1] : '0';

      return info;
    });

    return storeInfo;
  } catch (error) {
    console.warn('Failed to extract store info:', error.message);
    return {};
  }
}
