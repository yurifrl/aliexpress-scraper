export async function extractSpecs(page) {
  try {
    const specs = await page.evaluate(() => {
      const specList = [];

      // Try multiple selectors for specification section
      const specSelectors = [
        '[class*="specification"]',
        '[class*="product-prop"]',
        '.product-specs',
        '[id*="specification"]'
      ];

      let specSection = null;
      for (const selector of specSelectors) {
        specSection = document.querySelector(selector);
        if (specSection) break;
      }

      if (specSection) {
        // Try to find key-value pairs in various formats
        const rows = specSection.querySelectorAll('tr, li, [class*="prop-item"]');

        rows.forEach(row => {
          try {
            // Try colon-separated format first (most common)
            const text = row.textContent.trim();
            const match = text.match(/^(.+?):\s*(.+)$/);
            if (match) {
              const attrName = match[1].trim();
              const attrValue = match[2].trim();

              if (attrName && attrValue && attrName !== attrValue) {
                specList.push({ attrName, attrValue });
              }
            } else {
              // Try cell-based extraction
              const cells = row.querySelectorAll('td, span, div');
              if (cells.length >= 2) {
                const attrName = cells[0].textContent.trim();
                const attrValue = cells[1].textContent.trim();

                if (attrName && attrValue && attrName !== attrValue) {
                  specList.push({ attrName, attrValue });
                }
              }
            }
          } catch (err) {
            // Skip invalid rows
          }
        });
      }

      return specList;
    });

    return specs;
  } catch (error) {
    console.warn('Failed to extract specs:', error.message);
    return [];
  }
}
