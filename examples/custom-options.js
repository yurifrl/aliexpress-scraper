import scrape from '../src/aliexpressProductScraper.js';

// Advanced usage with custom options
async function customOptions() {
  const productId = '1005006553001875';

  const data = await scrape(productId, {
    // Get only 5-star reviews
    reviewsCount: 10,
    filterReviewsBy: 5,

    // Puppeteer configuration
    puppeteerOptions: {
      browserURL: 'http://localhost:9222',
      // OR launch your own browser:
      // executablePath: '/path/to/chrome',
      // headless: false,
      // args: ['--no-sandbox']
    }
  });

  // Filter reviews with photos
  const reviewsWithPhotos = data.reviews.filter(r => r.photos.length > 0);
  console.log(`Reviews with photos: ${reviewsWithPhotos.length}`);

  // Get specific variant options
  const colorOptions = data.variants.options.find(opt => opt.name.includes('cor'));
  if (colorOptions) {
    console.log('Available colors:', colorOptions.values.map(v => v.displayName));
  }

  return data;
}

customOptions().catch(console.error);
