export async function extractQuantity(page) {
  try {
    const quantity = await page.evaluate(() => {
      const result = {
        total: 0,
        available: 0
      };

      // Try to find quantity information
      const quantityEl = document.querySelector('[class*="quantity"], [class*="stock"], [data-quantity]');

      if (quantityEl) {
        const text = quantityEl.textContent;
        const match = text.match(/(\d+[\d,]*)/);

        if (match) {
          const qty = parseInt(match[1].replace(/,/g, ''), 10);
          result.total = qty;
          result.available = qty;
        }
      }

      return result;
    });

    return quantity;
  } catch (error) {
    console.warn('Failed to extract quantity:', error.message);
    return {
      total: 0,
      available: 0
    };
  }
}
