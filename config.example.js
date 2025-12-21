export default {
  // Array of AliExpress product IDs to scrape
  products: [
    '1005006553001875',
    // Add more product IDs here
  ],

  // Number of reviews to fetch per product (max 20, first page only)
  reviewsCount: 20,

  // Filter reviews by rating: 'all' or 1-5
  filterReviewsBy: 'all',

  // Auto-generate PDF catalog after scraping (can also use --pdf flag)
  generatePDF: false
};
