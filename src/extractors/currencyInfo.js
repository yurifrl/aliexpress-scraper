export async function extractCurrencyInfo(page) {
  try {
    const currencyInfo = await page.evaluate(() => {
      const info = {
        baseCurrencyCode: 'CNY',
        enableTransaction: true,
        currencySymbol: '$',
        symbolFront: true,
        currencyRate: 1.0,
        baseSymbolFront: true,
        currencyCode: 'USD',
        baseCurrencySymbol: 'CN¥',
        multiCurrency: true
      };

      // Try to detect currency from price elements
      const priceEl = document.querySelector('[class*="price"], .product-price-value');
      if (priceEl) {
        const text = priceEl.textContent;

        // Detect currency symbol
        if (text.includes('£')) {
          info.currencyCode = 'GBP';
          info.currencySymbol = '£';
        } else if (text.includes('€')) {
          info.currencyCode = 'EUR';
          info.currencySymbol = '€';
        } else if (text.includes('$')) {
          info.currencyCode = 'USD';
          info.currencySymbol = '$';
        } else if (text.includes('¥')) {
          info.currencyCode = 'CNY';
          info.currencySymbol = '¥';
        }

        // Detect symbol position
        const match = text.match(/^([£$€¥])/);
        info.symbolFront = !!match;
      }

      return info;
    });

    return currencyInfo;
  } catch (error) {
    console.warn('Failed to extract currency info:', error.message);
    return {
      baseCurrencyCode: 'CNY',
      enableTransaction: true,
      currencySymbol: '$',
      symbolFront: true,
      currencyRate: 1.0,
      baseSymbolFront: true,
      currencyCode: 'USD',
      baseCurrencySymbol: 'CN¥',
      multiCurrency: true
    };
  }
}
