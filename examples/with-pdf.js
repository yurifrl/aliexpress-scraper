import scrape from '../src/aliexpressProductScraper.js';
import { generateCatalogPDF } from '../src/pdf/pdfGenerator.js';

// Scrape multiple products and generate PDF catalog
async function scrapeWithPDF() {
  const productIds = [
    '1005006553001875',
    '1005004455545666'
  ];

  const allProducts = [];

  console.log(`Scraping ${productIds.length} products...`);

  for (const productId of productIds) {
    console.log(`\\nScraping ${productId}...`);

    const data = await scrape(productId, {
      reviewsCount: 20,
      filterReviewsBy: 'all',
      puppeteerOptions: {
        browserURL: 'http://localhost:9222'
      }
    });

    console.log(`✓ ${data.title.substring(0, 60)}...`);
    allProducts.push(data);
  }

  console.log('\\nGenerating PDF catalog...');
  const pdfPath = await generateCatalogPDF(allProducts);

  console.log(`\\n✓ PDF generated: ${pdfPath}`);
}

scrapeWithPDF().catch(console.error);
