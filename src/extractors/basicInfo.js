export async function extractBasicInfo(page, productId) {
  const info = {};

  try {
    // Extract title from h1 (there are multiple h1s, product title is usually the second one)
    info.title = await page.evaluate(() => {
      const h1Elements = document.querySelectorAll('h1');

      // Try to find the product title (longest h1, usually second one)
      let productTitle = '';
      h1Elements.forEach(h1 => {
        const text = h1.textContent.trim();
        if (text.length > productTitle.length && text.toLowerCase() !== 'aliexpress') {
          productTitle = text;
        }
      });

      return productTitle || '';
    });

    if (!info.title) {
      throw new Error('Title not found - critical field');
    }

    // Product ID
    info.productId = parseInt(productId, 10);

    // Category ID (optional)
    info.categoryId = await page.evaluate(() => {
      try {
        const categoryLink = document.querySelector('[data-category-id]');
        return categoryLink ? parseInt(categoryLink.getAttribute('data-category-id'), 10) : null;
      } catch {
        return null;
      }
    });

    // Orders count (optional)
    info.orders = await page.evaluate(() => {
      const ordersText = document.body.innerText.match(/(\d+[\d,]*)\+?\s*(orders?|sold)/i);
      return ordersText ? ordersText[1] + '+' : '';
    });

  } catch (error) {
    // Title is critical, throw error if missing
    if (!info.title) {
      throw new Error(`Failed to extract basic info for product ${productId}: ${error.message}`);
    }
    console.warn('Partial basic info extraction:', error.message);
  }

  return info;
}
