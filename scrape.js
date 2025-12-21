import scrape from './src/aliexpressProductScraper.js';
import config from "./config.js";
import fs from 'fs';
import { generateCatalogPDF } from './src/pdf/pdfGenerator.js';

function extractId(urlOrId) {
  return urlOrId.includes('http')
    ? urlOrId.split('/').pop().replace('.html', '')
    : urlOrId;
}

async function scrapeProduct(urlOrId) {
  const productId = extractId(urlOrId);

  console.log(`\n${'='.repeat(60)}\nExtraindo ${productId}...\n`);

  try {
    const data = await scrape(productId, {
      reviewsCount: config.reviewsCount,
      filterReviewsBy: config.filterReviewsBy,
      puppeteerOptions: {
        browserURL: process.env.BROWSER_URL || undefined, // Connect to existing browser if provided
        headless: false, // Keep browser visible for CAPTCHA solving
        executablePath: process.env.PUPPETEER_EXECUTABLE_PATH
      }
    });

    const filename = `product_${productId}.json`;
    fs.writeFileSync(filename, JSON.stringify(data, null, 2));

    console.log(`✅ ${filename}`);
    console.log(`   Título: ${data.title?.substring(0, 60)}...`);
    console.log(`   Reviews: ${data.ratings?.averageStar}/5 (${data.ratings?.totalStartCount} total, ${data.reviews?.filter(r => r.photos?.length > 0).length} com fotos)`);
    console.log(`   Imagens: ${data.images?.length}`);
    console.log(`   Variants: ${data.variants?.prices?.length} SKUs`);
    console.log(`   Specs: ${data.specs?.length}`);

    return data;

  } catch (error) {
    console.error(`❌ Erro: ${error.message}`);
    return null;
  }
}

async function main() {
  const shouldGeneratePDF = process.argv.includes('--pdf') || config.generatePDF;
  const allProducts = [];

  console.log(`\n${'='.repeat(60)}`);
  console.log(`Scraping ${config.products.length} produto(s)`);
  if (shouldGeneratePDF) {
    console.log('📄 PDF will be generated after scraping');
  }
  console.log('='.repeat(60));

  for (const product of config.products) {
    const data = await scrapeProduct(product);
    if (data && shouldGeneratePDF) {
      allProducts.push(data);
    }
  }

  console.log(`\n${'='.repeat(60)}`);
  console.log('✅ COMPLETO!');
  console.log('='.repeat(60) + '\n');

  // Generate PDF if requested
  if (shouldGeneratePDF && allProducts.length > 0) {
    console.log('Generating PDF catalog...');
    try {
      await generateCatalogPDF(allProducts);
    } catch (error) {
      console.error('❌ PDF generation failed:', error.message);
    }
  }
}

main();
