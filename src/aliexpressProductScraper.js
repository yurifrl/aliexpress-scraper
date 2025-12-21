import { BrowserController } from './browserController.js';
import { extractImages } from './extractors/images.js';
import { extractBasicInfo } from './extractors/basicInfo.js';
import { extractStoreInfo } from './extractors/storeInfo.js';
import { extractRatings } from './extractors/ratings.js';
import { extractReviews } from './extractors/reviews.js';
import { extractVariants } from './extractors/variants.js';
import { extractSpecs } from './extractors/specs.js';
import { extractShipping } from './extractors/shipping.js';
import { extractDescription } from './extractors/description.js';
import { extractCurrencyInfo } from './extractors/currencyInfo.js';
import { extractQuantity } from './extractors/quantity.js';

const AliexpressProductScraper = async (
  id,
  { reviewsCount = 20, filterReviewsBy = "all", puppeteerOptions = {} } = {}
) => {
  if (!id) {
    throw new Error("Please provide a valid product id");
  }

  const controller = new BrowserController({
    puppeteerOptions,
    timeout: 30000,
    waitTime: 15000
  });

  try {
    // Launch browser and navigate to product
    await controller.launch();
    await controller.navigateToProduct(id);

    const page = controller.getPage();

    // Extract all data (some in parallel for efficiency)
    const [
      basicInfo,
      images,
      storeInfo,
      ratings,
      reviews,
      variants,
      specs,
      shipping,
      description,
      currencyInfo,
      quantity
    ] = await Promise.all([
      extractBasicInfo(page, id),
      extractImages(page),
      extractStoreInfo(page),
      extractRatings(page),
      extractReviews(page, { reviewsCount, filterReviewsBy, productId: id }),
      extractVariants(page),
      extractSpecs(page),
      extractShipping(page),
      extractDescription(page),
      extractCurrencyInfo(page),
      extractQuantity(page)
    ]);

    // Critical field validation
    if (!basicInfo.title || !basicInfo.productId) {
      throw new Error(`Critical fields missing for product ${id}`);
    }

    if (!images || images.length === 0) {
      console.warn(`No images found for product ${id}`);
    }

    // Calculate price ranges from variants
    const priceRanges = calculatePriceRanges(variants.prices);

    // Assemble response in exact format
    const json = {
      title: basicInfo.title,
      categoryId: basicInfo.categoryId || 0,
      productId: basicInfo.productId,
      quantity: quantity,
      description: description,
      orders: basicInfo.orders || '',
      storeInfo: storeInfo,
      ratings: ratings,
      images: images,
      reviews: reviews,
      variants: {
        options: variants.options || [],
        prices: variants.prices || []
      },
      specs: specs,
      currencyInfo: currencyInfo,
      originalPrice: priceRanges.originalPrice,
      salePrice: priceRanges.salePrice,
      shipping: shipping
    };

    return json;

  } catch (error) {
    console.error(error);
    throw error;
  } finally {
    await controller.close();
  }
};

function calculatePriceRanges(prices) {
  const result = {
    originalPrice: {
      min: { currency: 'USD', formatedAmount: '$0.00', value: 0 },
      max: { currency: 'USD', formatedAmount: '$0.00', value: 0 }
    },
    salePrice: {
      min: { currency: 'USD', formatedAmount: '$0.00', value: 0 },
      max: { currency: 'USD', formatedAmount: '$0.00', value: 0 }
    }
  };

  if (!prices || prices.length === 0) {
    return result;
  }

  const originalPrices = prices.map(p => p.originalPrice?.value || 0).filter(v => v > 0);
  const salePrices = prices.map(p => p.salePrice?.value || 0).filter(v => v > 0);

  if (originalPrices.length > 0) {
    const minOriginal = Math.min(...originalPrices);
    const maxOriginal = Math.max(...originalPrices);
    const currency = prices[0].originalPrice?.currency || 'USD';
    const symbol = prices[0].originalPrice?.formatedAmount?.match(/^[^\d.,]+/)?.[0] || '$';

    result.originalPrice.min = {
      currency: currency,
      formatedAmount: `${symbol}${minOriginal.toFixed(2)}`,
      value: minOriginal
    };
    result.originalPrice.max = {
      currency: currency,
      formatedAmount: `${symbol}${maxOriginal.toFixed(2)}`,
      value: maxOriginal
    };
  }

  if (salePrices.length > 0) {
    const minSale = Math.min(...salePrices);
    const maxSale = Math.max(...salePrices);
    const currency = prices[0].salePrice?.currency || 'USD';
    const symbol = prices[0].salePrice?.formatedAmount?.match(/^[^\d.,]+/)?.[0] || '$';

    result.salePrice.min = {
      currency: currency,
      formatedAmount: `${symbol}${minSale.toFixed(2)}`,
      value: minSale
    };
    result.salePrice.max = {
      currency: currency,
      formatedAmount: `${symbol}${maxSale.toFixed(2)}`,
      value: maxSale
    };
  }

  return result;
}

export default AliexpressProductScraper;
