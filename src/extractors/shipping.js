export async function extractShipping(page) {
  try {
    const shipping = await page.evaluate(() => {
      const shippingList = [];

      // Find shipping section
      const shippingSection = document.querySelector('[class*="shipping"], .delivery-info, [data-shipping]');

      if (shippingSection) {
        const shippingOptions = shippingSection.querySelectorAll('[class*="shipping-item"], .delivery-option');

        shippingOptions.forEach(option => {
          try {
            const shippingInfo = {};

            // Provider name
            const providerEl = option.querySelector('[class*="provider"], [class*="company"]');
            shippingInfo.deliveryProviderName = providerEl ? providerEl.textContent.trim() : 'Standard Shipping';
            shippingInfo.company = shippingInfo.deliveryProviderName;
            shippingInfo.provider = 'aliexpress';

            // Tracking
            shippingInfo.tracking = 'visible';

            // Delivery time
            const timeEl = option.querySelector('[class*="time"], [class*="days"]');
            if (timeEl) {
              const timeText = timeEl.textContent;
              const match = timeText.match(/(\d+)[\s-]+(\d+)/);
              if (match) {
                shippingInfo.deliveryInfo = {
                  min: parseInt(match[1], 10),
                  max: parseInt(match[2], 10)
                };
              } else {
                const singleMatch = timeText.match(/(\d+)/);
                const days = singleMatch ? parseInt(singleMatch[1], 10) : 5;
                shippingInfo.deliveryInfo = { min: days, max: days };
              }
            } else {
              shippingInfo.deliveryInfo = { min: 5, max: 5 };
            }

            // Shipping cost
            const costEl = option.querySelector('[class*="cost"], [class*="fee"], [class*="price"]');
            const costText = costEl ? costEl.textContent : 'Free';
            const costMatch = costText.match(/[\d,.]+/);

            shippingInfo.shippingInfo = {
              from: 'China',
              fromCode: 'CN',
              to: 'Unknown',
              toCode: 'XX',
              fees: costText,
              displayAmount: costMatch ? parseFloat(costMatch[0].replace(',', '')) : 0,
              displayCurrency: 'USD'
            };

            // Warehouse type
            shippingInfo.warehouseType = 'own_warehouse';

            shippingList.push(shippingInfo);
          } catch (err) {
            console.warn('Failed to parse shipping option:', err);
          }
        });
      }

      // If no shipping info found, return default
      if (shippingList.length === 0) {
        shippingList.push({
          deliveryProviderName: 'Standard Shipping',
          tracking: 'visible',
          provider: 'aliexpress',
          company: 'Standard Shipping',
          deliveryInfo: { min: 5, max: 5 },
          shippingInfo: {
            from: 'China',
            fromCode: 'CN',
            to: 'Unknown',
            toCode: 'XX',
            fees: 'Free',
            displayAmount: 0,
            displayCurrency: 'USD'
          },
          warehouseType: 'own_warehouse'
        });
      }

      return shippingList;
    });

    return shipping;
  } catch (error) {
    console.warn('Failed to extract shipping:', error.message);
    return [];
  }
}
