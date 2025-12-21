export async function extractVariants(page) {
  try {
    const variants = await page.evaluate(() => {
      const result = {
        options: [],
        prices: []
      };

      // Extract variant options (Color, Size, etc.)
      const optionGroups = document.querySelectorAll('[class*="sku-item--property"], [class*="sku-property"], .sku-attr, [data-sku-prop-id]');

      optionGroups.forEach((group, groupIndex) => {
        try {
          const option = {
            id: groupIndex + 14, // Start from 14 like the example
            name: '',
            values: []
          };

          // Get option name - extract from first value's text before colon
          const firstValue = group.querySelector('[class*="item"], .sku-property-item, [data-sku-id]');
          if (firstValue) {
            const fullText = firstValue.textContent.trim();
            const colonMatch = fullText.match(/^([^:]+):/);
            if (colonMatch) {
              option.name = colonMatch[1].trim();
            }
          }

          // Get option values
          const valueElements = group.querySelectorAll('[class*="item"], .sku-property-item, [data-sku-id]');
          valueElements.forEach((valueEl, valueIndex) => {
            const value = {
              id: parseInt(valueEl.getAttribute('data-sku-id') || (valueIndex + 100), 10),
              name: '',
              displayName: '',
              image: ''
            };

            // Get value name - extract text after colon or use full text
            const fullText = valueEl.textContent.trim();
            const colonMatch = fullText.match(/:\s*(.+)$/);
            value.displayName = colonMatch ? colonMatch[1].trim() : fullText;
            value.name = value.displayName;

            // Get value image if present
            const imgEl = valueEl.querySelector('img');
            if (imgEl) {
              value.image = imgEl.src || imgEl.getAttribute('src') || '';
            }

            option.values.push(value);
          });

          if (option.values.length > 0) {
            result.options.push(option);
          }
        } catch (err) {
          console.warn('Failed to parse option group:', err);
        }
      });

      // Extract pricing information
      // This is complex as prices are usually in a script tag or dynamically loaded
      // For now, extract visible price information
      try {
        const priceEl = document.querySelector('[class*="price"], .product-price-value');
        if (priceEl) {
          const priceText = priceEl.textContent;
          const priceMatch = priceText.match(/[\d,.]+/);
          if (priceMatch) {
            const price = parseFloat(priceMatch[0].replace(',', ''));
            const currencyMatch = priceText.match(/([£$€¥₹₽]|USD|EUR|GBP|CNY)/);
            const currency = currencyMatch ? currencyMatch[1] : 'USD';

            // Create a basic price entry (will be enhanced if we can extract more detail)
            result.prices.push({
              skuId: 0,
              optionValueIds: '',
              availableQuantity: 0,
              originalPrice: {
                currency: currency,
                formatedAmount: currencyMatch ? currencyMatch[0] + priceMatch[0] : priceMatch[0],
                value: price
              },
              salePrice: {
                currency: currency,
                formatedAmount: currencyMatch ? currencyMatch[0] + priceMatch[0] : priceMatch[0],
                value: price
              }
            });
          }
        }
      } catch (err) {
        console.warn('Failed to extract price:', err);
      }

      return result;
    });

    return variants;
  } catch (error) {
    console.warn('Failed to extract variants:', error.message);
    return {
      options: [],
      prices: []
    };
  }
}
