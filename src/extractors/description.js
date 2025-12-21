export async function extractDescription(page) {
  try {
    const description = await page.evaluate(() => {
      // Try multiple selectors for description section
      const descSelectors = [
        '[class*="description"]',
        '[class*="product-desc"]',
        '.detail-desc',
        '[id*="description"]'
      ];

      let descSection = null;
      for (const selector of descSelectors) {
        descSection = document.querySelector(selector);
        if (descSection) break;
      }

      if (descSection) {
        return descSection.innerHTML;
      }

      return '';
    });

    return description;
  } catch (error) {
    console.warn('Failed to extract description:', error.message);
    return '';
  }
}
