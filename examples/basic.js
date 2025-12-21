import scrape from '../src/aliexpressProductScraper.js';

// Basic usage: scrape a single product
async function basic() {
  const productId = '1005006553001875';

  console.log(`Scraping product ${productId}...`);

  const data = await scrape(productId, {
    reviewsCount: 20,
    filterReviewsBy: 'all',
    puppeteerOptions: {
      browserURL: 'http://localhost:9222' // Connect to existing Chrome
    }
  });

  console.log('Product Title:', data.title);
  console.log('Images:', data.images.length);
  console.log('Reviews:', data.reviews.length);
  console.log('Rating:', data.ratings.averageStar);

  return data;
}

basic().catch(console.error);
