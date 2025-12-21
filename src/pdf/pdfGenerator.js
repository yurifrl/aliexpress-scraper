import PDFDocument from 'pdfkit';
import fs from 'fs';
import path from 'path';
import { downloadProductImages, cleanupImages } from './imageDownloader.js';
import { PAGE, FONTS, COLORS, SPACING, getContentWidth } from './utils/layout.js';

export async function generateCatalogPDF(products) {
  const timestamp = new Date().toISOString().replace(/[:.]/g, '-').split('T')[0] + '_' +
                   new Date().toTimeString().split(' ')[0].replace(/:/g, '');
  const filename = `catalog_${timestamp}.pdf`;

  const doc = new PDFDocument({
    size: 'LETTER',
    margins: PAGE.margin
  });

  const stream = fs.createWriteStream(filename);
  doc.pipe(stream);

  // Title page
  doc.fontSize(FONTS.title.size)
     .font(FONTS.title.font)
     .fillColor(COLORS.primary)
     .text('AliExpress Product Catalog', { align: 'center' });

  doc.moveDown();
  doc.fontSize(FONTS.body.size)
     .font(FONTS.body.font)
     .fillColor(COLORS.text)
     .text(`Generated: ${new Date().toLocaleString()}`, { align: 'center' });
  doc.text(`Total Products: ${products.length}`, { align: 'center' });

  // Table of Contents
  doc.addPage();
  doc.fontSize(FONTS.heading.size)
     .font(FONTS.heading.font)
     .text('Table of Contents');
  doc.moveDown();

  products.forEach((product, index) => {
    doc.fontSize(FONTS.body.size)
       .font(FONTS.body.font)
       .text(`${index + 1}. ${product.title?.substring(0, 80)}...`);
  });

  // Render each product
  for (const product of products) {
    await renderProduct(doc, product);
  }

  doc.end();

  return new Promise((resolve, reject) => {
    stream.on('finish', () => {
      console.log(`\n📄 PDF generated: ${filename}`);
      resolve(filename);
    });
    stream.on('error', reject);
  });
}

async function renderProduct(doc, product) {
  doc.addPage();

  let y = doc.y;

  // Product Header
  doc.fontSize(FONTS.title.size)
     .font(FONTS.title.font)
     .fillColor(COLORS.primary)
     .text(`PRODUCT: ${product.productId}`, PAGE.margin.left, y);

  y = doc.y + SPACING.line;

  doc.fontSize(FONTS.subheading.size)
     .font(FONTS.subheading.font)
     .fillColor(COLORS.text)
     .text(product.title, PAGE.margin.left, y, { width: getContentWidth() });

  y = doc.y + SPACING.section;

  // Store & Rating
  doc.fontSize(FONTS.body.size)
     .font(FONTS.body.font)
     .text(`Store: ${product.storeInfo?.name || 'N/A'} | Rating: ${product.ratings?.averageStar || '0'}/5 (${product.ratings?.totalStartCount || 0} reviews)`,
           PAGE.margin.left, y);

  y = doc.y + SPACING.section;

  // Download and embed images
  console.log(`  Downloading images for product ${product.productId}...`);
  const imagePaths = await downloadProductImages(product);

  // Main product image
  if (imagePaths.main.length > 0) {
    let imageEmbedded = false;

    console.log(`  Attempting to embed ${imagePaths.main.length} main images...`);

    for (const mainImage of imagePaths.main) {
      if (!mainImage) {
        console.log(`    Skip: null path`);
        continue;
      }

      if (!fs.existsSync(mainImage)) {
        console.log(`    Skip: ${mainImage} doesn't exist`);
        continue;
      }

      try {
        console.log(`    Trying to embed: ${path.basename(mainImage)}`);
        doc.image(mainImage, PAGE.margin.left + 100, y, { fit: [300, 300] });
        y += 320;
        imageEmbedded = true;
        console.log(`    ✓ Successfully embedded!`);
        break; // Use first successful image
      } catch (err) {
        console.log(`    ✗ Failed: ${err.message}`);
      }
    }

    if (!imageEmbedded) {
      console.log(`    No images embedded, showing placeholder`);
      doc.fontSize(FONTS.small.size)
         .fillColor(COLORS.darkGray)
         .text('[Image unavailable]', PAGE.margin.left + 100, y);
      y += 20;
    }
  }

  // Product Gallery (remaining images in 2x2 grid)
  if (imagePaths.main.length > 1) {
    doc.fontSize(FONTS.heading.size)
       .font(FONTS.heading.font)
       .fillColor(COLORS.text)
       .text('PRODUCT GALLERY', PAGE.margin.left, y);

    y = doc.y + SPACING.line;

    const galleryImages = imagePaths.main.slice(1, 9); // Max 8 images
    const imagesPerRow = 2;
    const imageWidth = 150;
    const imageSpacing = 20;

    for (let i = 0; i < galleryImages.length; i++) {
      const imgPath = galleryImages[i];
      if (!imgPath || !fs.existsSync(imgPath)) continue;

      const row = Math.floor(i / imagesPerRow);
      const col = i % imagesPerRow;
      const x = PAGE.margin.left + (col * (imageWidth + imageSpacing));
      const yPos = y + (row * (imageWidth + imageSpacing));

      if (yPos > PAGE.height - 200) {
        doc.addPage();
        y = PAGE.margin.top;
        break;
      }

      try {
        doc.image(imgPath, x, yPos, { fit: [imageWidth, imageWidth] });
      } catch (err) {
        // Skip failed image
      }
    }

    y += Math.ceil(Math.min(galleryImages.length, 8) / imagesPerRow) * (imageWidth + imageSpacing) + SPACING.section;
  }

  // Pricing
  doc.fontSize(FONTS.heading.size)
     .font(FONTS.heading.font)
     .text('PRICING', PAGE.margin.left, y);

  y = doc.y + SPACING.line;

  doc.fontSize(FONTS.body.size)
     .font(FONTS.body.font)
     .text(`Original: ${product.originalPrice?.min?.formatedAmount || 'N/A'} - ${product.originalPrice?.max?.formatedAmount || 'N/A'}`,
           PAGE.margin.left, y);

  y = doc.y;
  doc.text(`Sale: ${product.salePrice?.min?.formatedAmount || 'N/A'} - ${product.salePrice?.max?.formatedAmount || 'N/A'}`,
           PAGE.margin.left, y);

  y = doc.y;
  doc.text(`Available: ${product.quantity?.available || 0} units | Orders: ${product.orders || 'N/A'}`,
           PAGE.margin.left, y);

  y = doc.y + SPACING.section;

  // Ratings
  doc.fontSize(FONTS.heading.size)
     .font(FONTS.heading.font)
     .text('RATINGS', PAGE.margin.left, y);

  y = doc.y + SPACING.line;

  doc.fontSize(FONTS.body.size)
     .font(FONTS.body.font)
     .text(`⭐ ${product.ratings?.averageStar || 0}/5 (${product.ratings?.totalStartCount || 0} total)`, PAGE.margin.left, y);

  y = doc.y;
  doc.text(`5★: ${product.ratings?.fiveStarCount || 0} | 4★: ${product.ratings?.fourStarCount || 0} | 3★: ${product.ratings?.threeStarCount || 0} | 2★: ${product.ratings?.twoStarCount || 0} | 1★: ${product.ratings?.oneStarCount || 0}`,
           PAGE.margin.left, y);

  y = doc.y + SPACING.section;

  // Specifications
  if (product.specs && product.specs.length > 0) {
    doc.fontSize(FONTS.heading.size)
       .font(FONTS.heading.font)
       .text('SPECIFICATIONS', PAGE.margin.left, y);

    y = doc.y + SPACING.line;

    product.specs.forEach(spec => {
      if (y > PAGE.height - 100) {
        doc.addPage();
        y = PAGE.margin.top;
      }
      doc.fontSize(FONTS.body.size)
         .font(FONTS.body.font)
         .text(`${spec.attrName}: ${spec.attrValue}`, PAGE.margin.left, y);
      y = doc.y;
    });

    y += SPACING.section;
  }

  // Variants
  if (product.variants?.options && product.variants.options.length > 0) {
    if (y > PAGE.height - 200) {
      doc.addPage();
      y = PAGE.margin.top;
    }

    doc.fontSize(FONTS.heading.size)
       .font(FONTS.heading.font)
       .fillColor(COLORS.text)
       .text('VARIANT OPTIONS', PAGE.margin.left, y);

    y = doc.y + SPACING.line;

    product.variants.options.forEach((option, idx) => {
      if (y > PAGE.height - 100) {
        doc.addPage();
        y = PAGE.margin.top;
      }

      doc.fontSize(FONTS.subheading.size)
         .font(FONTS.subheading.font)
         .text(`${option.name || `Option ${idx + 1}`}:`, PAGE.margin.left, y);

      y = doc.y + SPACING.line;

      // List all values
      const values = option.values || [];
      values.forEach((value, vIdx) => {
        if (y > PAGE.height - 50) {
          doc.addPage();
          y = PAGE.margin.top;
        }
        doc.fontSize(FONTS.body.size)
           .font(FONTS.body.font)
           .text(`  • ${value.displayName || value.name || `Value ${vIdx + 1}`}`,
                 PAGE.margin.left + 20, y);
        y = doc.y;
      });

      y += SPACING.paragraph;
    });

    y += SPACING.section;
  }

  // Variant Prices (SKU Table)
  if (product.variants?.prices && product.variants.prices.length > 0) {
    if (y > PAGE.height - 200) {
      doc.addPage();
      y = PAGE.margin.top;
    }

    doc.fontSize(FONTS.heading.size)
       .font(FONTS.heading.font)
       .text('VARIANT PRICES', PAGE.margin.left, y);

    y = doc.y + SPACING.line;

    // Table header
    const colWidth = 100;
    doc.fontSize(FONTS.small.size)
       .font(FONTS.heading.font)
       .fillColor(COLORS.darkGray);

    doc.text('SKU ID', PAGE.margin.left, y, { width: colWidth, continued: true })
       .text('Options', { width: colWidth, continued: true })
       .text('Qty', { width: 50, continued: true })
       .text('Original', { width: 80, continued: true })
       .text('Sale', { width: 80 });

    y = doc.y + SPACING.line;

    // Draw header line
    doc.moveTo(PAGE.margin.left, y)
       .lineTo(PAGE.margin.left + getContentWidth(), y)
       .stroke();

    y += SPACING.line;

    // Table rows
    doc.fontSize(FONTS.small.size)
       .font(FONTS.body.font)
       .fillColor(COLORS.text);

    product.variants.prices.forEach((price, idx) => {
      if (y > PAGE.height - 50) {
        doc.addPage();
        y = PAGE.margin.top + 50;
      }

      const skuId = String(price.skuId || 'N/A');
      const options = price.optionValueIds || 'N/A';
      const qty = String(price.availableQuantity || 0);
      const original = price.originalPrice?.formatedAmount || 'N/A';
      const sale = price.salePrice?.formatedAmount || 'N/A';

      doc.text(skuId.substring(0, 12), PAGE.margin.left, y, { width: colWidth, continued: true })
         .text(options.substring(0, 15), { width: colWidth, continued: true })
         .text(qty, { width: 50, continued: true })
         .text(original, { width: 80, continued: true })
         .text(sale, { width: 80 });

      y = doc.y + SPACING.line;
    });

    y += SPACING.section;
  }

  // Shipping
  if (product.shipping && product.shipping.length > 0) {
    doc.fontSize(FONTS.heading.size)
       .font(FONTS.heading.font)
       .text('SHIPPING', PAGE.margin.left, y);

    y = doc.y + SPACING.line;

    product.shipping.forEach(ship => {
      if (y > PAGE.height - 100) {
        doc.addPage();
        y = PAGE.margin.top;
      }
      doc.fontSize(FONTS.body.size)
         .font(FONTS.body.font)
         .text(`${ship.deliveryProviderName}: ${ship.deliveryInfo?.min}-${ship.deliveryInfo?.max} days | ${ship.shippingInfo?.fees}`,
               PAGE.margin.left, y);
      y = doc.y;
    });

    y += SPACING.section;
  }

  // Reviews
  if (product.reviews && product.reviews.length > 0) {
    doc.fontSize(FONTS.heading.size)
       .font(FONTS.heading.font)
       .text('REVIEWS', PAGE.margin.left, y);

    y = doc.y + SPACING.line;

    product.reviews.slice(0, 10).forEach((review, idx) => {
      if (y > PAGE.height - 150) {
        doc.addPage();
        y = PAGE.margin.top;
      }

      doc.fontSize(FONTS.body.size)
         .font(FONTS.body.font)
         .text(`${review.name} (${review.country}) - ${'⭐'.repeat(review.rating || 0)}`,
               PAGE.margin.left, y);

      y = doc.y;
      doc.fontSize(FONTS.small.size)
         .text(`${review.date} | ${review.info}`, PAGE.margin.left, y);

      y = doc.y;
      if (review.content) {
        doc.fontSize(FONTS.body.size)
           .text(review.content, PAGE.margin.left, y, { width: getContentWidth() });
        y = doc.y;
      }

      // Review photos
      if (review.photos && review.photos.length > 0 && imagePaths.reviews.length > idx) {
        // Show first review photo only to save space
        y += SPACING.paragraph;
      }

      y += SPACING.paragraph;
    });
  }

  // Don't cleanup yet - keep for debugging
  // cleanupImages(product.productId);
}
