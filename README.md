# AliExpress Product Scraper

> DOM-based AliExpress product scraper with PDF catalog export

[![License: MIT](https://img.shields.io/badge/License-MIT-yellow.svg)](https://opensource.org/licenses/MIT)
[![Node.js Version](https://img.shields.io/badge/node-%3E%3D18.0.0-brightgreen)](https://nodejs.org)

## Features

- 🔍 **Complete Product Data** - Title, images, variants, specs, reviews, ratings, shipping
- 📄 **PDF Catalog Export** - Generate beautiful PDF catalogs with embedded images
- 🖼️ **Image Processing** - Auto-converts WEBP/AVIF to JPG for PDF compatibility
- 🌐 **CAPTCHA Handling** - Connect to existing browser session to bypass bot detection
- 🔄 **DOM-Based** - Works with 2025 AliExpress (runParams.data deprecated)
- ⚡ **Parallel Extraction** - Efficient data extraction with Promise.all
- 🛡️ **Error Resilient** - Graceful handling of missing data sections

## Installation

```bash
bun install
# or
npm install
```

## Quick Start

### 1. Launch Persistent Browser (Recommended)

The scraper needs a browser session to bypass CAPTCHA. Use the built-in browser launcher:

```bash
# Terminal 1: Launch persistent browser
bun run browser
# or: node browser.js
```

This will:
- Open Chrome with debugging enabled
- Navigate to AliExpress homepage
- Prompt you to solve CAPTCHA once
- Keep browser session alive for multiple scrapes

**Alternative**: Manual Chrome launch
```bash
/Applications/Google\ Chrome.app/Contents/MacOS/Google\ Chrome \\
  --remote-debugging-port=9222 \\
  --user-data-dir=/tmp/chrome-debug
```

### 2. Configure Products

Create `config.js`:

```javascript
export default {
  products: [
    '1005006553001875',
    '1005004455545666',
  ],
  reviewsCount: 20,
  filterReviewsBy: 'all',
  generatePDF: false
};
```

### 3. Run Scraper

```bash
# Terminal 2: Scrape products (auto-detects persistent browser)
node scrape.js

# OR explicitly set browser URL
BROWSER_URL=http://localhost:9222 node scrape.js

# Scrape AND generate PDF
node scrape.js --pdf
```

The scraper automatically detects if a persistent browser is running on port 9222.

## Usage

### Programmatic API

```javascript
import scrape from './src/aliexpressProductScraper.js';

const productData = await scrape('1005006553001875', {
  reviewsCount: 20,
  filterReviewsBy: 'all',
  puppeteerOptions: {
    browserURL: 'http://localhost:9222'
  }
});

console.log(productData);
```

### PDF Generation

```javascript
import { generateCatalogPDF } from './src/pdf/pdfGenerator.js';

const products = [
  // ... your scraped product data
];

await generateCatalogPDF(products);
// Generates: catalog_YYYY-MM-DD_HHmmss.pdf
```

## Configuration

### Options

| Option | Type | Default | Description |
|--------|------|---------|-------------|
| `products` | `string[]` | `[]` | Array of AliExpress product IDs |
| `reviewsCount` | `number` | `20` | Number of reviews to scrape (max 20) |
| `filterReviewsBy` | `string\|number` | `'all'` | Filter reviews by rating: `'all'`, `1`, `2`, `3`, `4`, `5` |
| `generatePDF` | `boolean` | `false` | Auto-generate PDF after scraping |
| `puppeteerOptions` | `object` | `{}` | Puppeteer launch options |

### Puppeteer Options

```javascript
{
  puppeteerOptions: {
    browserURL: 'http://localhost:9222',  // Connect to existing browser
    executablePath: '/path/to/chrome',    // Chrome executable
    headless: false,                       // Show browser window
    // ... any Puppeteer launch option
  }
}
```

## Output Format

### JSON Output

Each product generates `product_<id>.json` with complete data:

```json
{
  "title": "Product Title",
  "productId": 1005006553001875,
  "images": ["https://..."],
  "reviews": [{
    "name": "Reviewer",
    "rating": 5,
    "content": "Great product!",
    "photos": ["https://..."]
  }],
  "variants": {
    "options": [{
      "name": "Color",
      "values": [{"name": "Red", "id": 123}]
    }],
    "prices": [{
      "skuId": 12000123,
      "salePrice": {"value": 19.99}
    }]
  },
  "specs": [{"attrName": "Material", "attrValue": "Aluminum"}],
  "ratings": {
    "averageStar": "4.7",
    "totalStartCount": 1234
  },
  "storeInfo": {"name": "Store Name"},
  "shipping": [...]
}
```

### PDF Output

`catalog_YYYY-MM-DD_HHmmss.pdf` contains:

- **Table of Contents** - All products
- **Per Product**:
  - Header (ID, title, store, rating)
  - Main product image
  - Gallery images (2x2 grid)
  - Pricing table
  - Ratings breakdown
  - Variant options (all choices)
  - Variant prices (SKU table)
  - Specifications
  - Shipping options
  - Reviews with photos

## CLI Commands

```bash
# Scrape only (save JSON)
bun start

# Scrape + generate PDF
bun start --pdf

# Run tests
bun test

# Alternative scripts
bun run scrape
bun run scrape:pdf
```

## Architecture

### Scraping Flow

```
Browser Controller (Puppeteer)
  ↓
Connect to Chrome (port 9222)
  ↓
Navigate to product page
  ↓
Wait 15s + networkidle2
  ↓
Parallel Extraction (11 extractors)
  ├─ Basic Info (title, ID)
  ├─ Images (gallery)
  ├─ Store Info
  ├─ Ratings
  ├─ Reviews (API endpoint)
  ├─ Variants
  ├─ Specs
  ├─ Shipping
  ├─ Description
  ├─ Currency
  └─ Quantity
  ↓
Assemble JSON
  ↓
Save product_<id>.json
```

### PDF Generation Flow

```
All Product JSONs
  ↓
Download Images (→ images/)
  ├─ Convert WEBP/AVIF → JPG (Sharp)
  └─ Save to images/<productId>_<index>.jpg
  ↓
Generate PDF Document
  ├─ Table of Contents
  ├─ For each product:
  │   ├─ Render header
  │   ├─ Embed images
  │   ├─ Render tables (variants, specs, shipping)
  │   └─ Render reviews
  ↓
Save catalog_<timestamp>.pdf
```

## Troubleshooting

### CAPTCHA / "Are you a robot?"

**Solution**: Use Chrome Remote Debugging

```bash
# 1. Start Chrome with debugging
/Applications/Google\ Chrome.app/Contents/MacOS/Google\ Chrome \\
  --remote-debugging-port=9222 \\
  --user-data-dir=/tmp/chrome-debug

# 2. Navigate to AliExpress, solve CAPTCHA manually

# 3. Run scraper with BROWSER_URL
BROWSER_URL=http://localhost:9222 bun start
```

### Images Not in PDF

- PDFKit only supports JPG/PNG
- WEBP/AVIF images auto-converted using Sharp
- If conversion fails, image skipped

### Slow Performance

- **Expected**: 15-30 seconds per product
- Required for full JavaScript render
- AliExpress loads data dynamically

### Apple Silicon / Rosetta Issues

- Use Chrome remote debugging (recommended)
- Or set `PUPPETEER_EXECUTABLE_PATH` to system Chrome

## Development

### Running Tests

```bash
bun test                # Run all tests
bun test --watch        # Watch mode
```

### Project Structure

```
├── src/
│   ├── aliexpressProductScraper.js  # Main scraper
│   ├── browserController.js         # Puppeteer wrapper
│   ├── extractors/                  # Data extractors
│   │   ├── basicInfo.js
│   │   ├── images.js
│   │   ├── reviews.js
│   │   ├── variants.js
│   │   └── ... (11 total)
│   └── pdf/                         # PDF generation
│       ├── pdfGenerator.js
│       ├── imageDownloader.js
│       └── utils/
├── tests/                           # Test suite
├── examples/                        # Usage examples
├── scrape.js                        # CLI entry point
├── config.js                        # Configuration (gitignored)
└── index.js                         # Library export
```

## API Reference

### `scrape(productId, options)`

Scrapes a single AliExpress product.

**Parameters:**
- `productId` (string) - AliExpress product ID
- `options` (object) - Configuration options
  - `reviewsCount` (number) - Reviews to fetch (default: 20)
  - `filterReviewsBy` (string|number) - Rating filter (default: 'all')
  - `puppeteerOptions` (object) - Puppeteer options

**Returns:** `Promise<ProductData>`

**Example:**
```javascript
const data = await scrape('1005006553001875', {
  reviewsCount: 10,
  filterReviewsBy: 5
});
```

### `generateCatalogPDF(products)`

Generates PDF catalog from product data.

**Parameters:**
- `products` (array) - Array of product data objects

**Returns:** `Promise<string>` - Path to generated PDF

**Example:**
```javascript
const pdfPath = await generateCatalogPDF([product1, product2]);
```

## Contributing

See [CONTRIBUTING.md](CONTRIBUTING.md) for development guidelines.

## License

MIT © [Your Name]

## Acknowledgments

- Original concept from [aliexpress-product-scraper](https://github.com/sudheer-ranga/aliexpress-product-scraper) v2.x
- Rebuilt for 2025 AliExpress DOM structure
- PDF generation powered by PDFKit and Sharp
