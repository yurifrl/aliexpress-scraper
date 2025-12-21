# Project Context for AI Agents

## Quick Reference

### Getting Started
1. **Launch browser**: `bun run browser` (solve CAPTCHA once)
2. **Run scraper**: `bun start` (auto-connects to persistent browser)
3. **With PDF**: `bun run scrape:pdf`

### Key Scripts
- `browser.js` - Persistent browser launcher (port 9222)
- `scrape.js` - Main scraper entry point
- `debug.js` - Debug page structure (screenshot + logs)

### Configuration
- `config.js` - Product IDs, review settings, PDF flag
- `config.example.js` - Template for users

## Architecture Overview

### v3.0.0 Rewrite (DOM-Based)
AliExpress removed `runParams.data` in 2025. Complete rewrite to use DOM extraction after full page render.

**Core Flow:**
1. Browser controller (Puppeteer) navigates to product page
2. Wait for page render (15s + networkidle2)
3. Execute parallel extractors on DOM
4. Assemble JSON response
5. Optionally generate PDF catalog

**Key Files:**
- `src/browserController.js` - Puppeteer wrapper with CAPTCHA handling
- `src/aliexpressProductScraper.js` - Main scraper orchestration
- `src/extractors/*.js` - Modular DOM extractors (10 total)
- `src/pdf/pdfGenerator.js` - PDF catalog generation

### Extractors (Parallel Execution)
1. **basicInfo** - Title, productId, categoryId, orders
2. **images** - High-res conversion (_960x960q75.jpg)
3. **storeInfo** - Store name, rating, companyId
4. **ratings** - Star breakdown, averages
5. **reviews** - Click to expand, extract with photos
6. **variants** - Options, SKUs, prices
7. **specs** - Specification table
8. **shipping** - Delivery estimates, costs
9. **description** - Full HTML content
10. **currencyInfo** - Currency codes, conversion rates
11. **quantity** - Available stock

## CAPTCHA Challenge

### Problem
AliExpress shows reCAPTCHA on automated requests. Cannot fully automate testing.

### Solution: Persistent Browser
- Launch once with `browser.js`
- Solve CAPTCHA manually
- Keep session alive
- Scraper connects to existing browser instance

### Browser Detection
```javascript
// Auto-detects BROWSER_URL or BROWSER_PORT=9222
const browserURL = process.env.BROWSER_URL ||
  (process.env.BROWSER_PORT ? `http://localhost:${process.env.BROWSER_PORT}` : undefined);
```

### Alternative Approaches
1. **CAPTCHA Service** - 2Captcha, Anti-Captcha (not implemented)
2. **User Data Dir** - Persist cookies/session between runs
3. **Rate Limiting** - Slower scraping to avoid detection

## Testing Status

### Completed
- ✅ All extractor modules written
- ✅ Browser controller with CAPTCHA detection
- ✅ Persistent browser solution
- ✅ Documentation (README, QUICKSTART, TESTING)

### Blocked - Needs Manual Testing
- ⏳ DOM selector validation (requires CAPTCHA solve)
- ⏳ End-to-end extraction with real products
- ⏳ Performance validation (<30s requirement)
- ⏳ Image URL conversion accuracy
- ⏳ PDF generation with multiple products

### How to Test
See `TESTING.md` for detailed manual testing workflow.

**Quick validation:**
```bash
# Terminal 1
bun run browser  # Solve CAPTCHA

# Terminal 2
bun run debug    # Screenshot + structure check
# OR
bun start        # Full extraction test
```

Check `product_*.json` for:
- Non-empty title
- Images array with _960x960q75.jpg URLs
- Variants/prices populated
- Reviews with photos (if available)

## DOM Selector Strategy

Extractors use multiple fallback strategies:

**Example: Title extraction**
```javascript
// Try longest h1 (exclude "aliexpress")
const h1Elements = document.querySelectorAll('h1');
let productTitle = '';
h1Elements.forEach(h1 => {
  const text = h1.textContent.trim();
  if (text.length > productTitle.length &&
      text.toLowerCase() !== 'aliexpress') {
    productTitle = text;
  }
});
```

**Key Patterns:**
- Images: `img[src*="/kf/"]`
- Variants: Script tag with `skuModule` data
- Reviews: Click-to-expand, then extract cards
- Specs: Table with key-value pairs

**Risk:** AliExpress may change DOM structure. Selectors need validation with live pages.

## Development Workflow

### Adding New Extractor
1. Create `src/extractors/newFeature.js`
2. Export async function: `export async function extractNewFeature(page)`
3. Add to parallel execution in `src/aliexpressProductScraper.js`
4. Update type definitions if using TypeScript

### Debugging Extraction Issues
```bash
# Launch debug mode
bun run debug

# Check outputs:
# - debug.png (screenshot)
# - Console logs (page structure)

# Inspect live page in persistent browser
bun run browser
# Navigate manually, inspect DOM
```

### Performance Optimization
Current: 15s wait + network time

**Potential improvements:**
- Reduce wait time if page loads faster
- Skip unused extractors (make configurable)
- Batch products with shared browser instance (already done)

## PDF Generation

Uses `pdfkit` + `sharp` for image processing.

**Flow:**
1. Scrape products → `product_*.json` files
2. Load all JSON files
3. Convert WEBP/AVIF images to JPG (browser compatibility)
4. Generate PDF with embedded images
5. Output: `catalog_YYYY-MM-DD_HHmmss.pdf`

**Image Processing:**
```javascript
// WEBP/AVIF → JPG conversion
const processedBuffer = await sharp(imageBuffer)
  .jpeg({ quality: 80 })
  .toBuffer();
```

**Known Issues:**
- Large images increase PDF size
- Network errors on image fetch (handled gracefully)
- PDF generation can be slow (30s+ for 10 products)

## Environment Variables

```bash
# Browser connection
BROWSER_URL=http://localhost:9222
BROWSER_PORT=9222

# Chrome path (macOS default)
PUPPETEER_EXECUTABLE_PATH=/Applications/Google\ Chrome.app/Contents/MacOS/Google\ Chrome
```

## Common Issues

### "Failed to extract basic info"
- Browser not connected
- CAPTCHA appeared again (solve it)
- Page didn't load fully (increase waitTime)

### "Protocol error: Target closed"
- Browser window closed unexpectedly
- Network timeout during extraction
- Page navigation interrupted

### Empty/Missing Data
- DOM selectors outdated (AliExpress changed structure)
- Page loaded but content didn't render
- Product page error (404, region blocked)

## Future Improvements

1. **Automated Testing**
   - CAPTCHA solving service integration
   - Mocked page responses for unit tests
   - Screenshot diffing for selector validation

2. **Robustness**
   - Retry logic for failed extractions
   - Multiple selector fallbacks per field
   - Better error messages with debugging hints

3. **Performance**
   - Configurable extractor selection
   - Intelligent wait strategies (detect page ready)
   - Connection pooling for multiple products

4. **Features**
   - Shipping destination selector
   - Variant price comparison
   - Review sentiment analysis
   - Multi-currency support

## Project Structure

```
aliexpress-scraper/
├── browser.js              # Persistent browser launcher
├── scrape.js              # Main entry point
├── debug.js               # Debug helper
├── config.js              # User configuration (gitignored)
├── config.example.js      # Config template
├── index.js               # Package exports
│
├── src/
│   ├── aliexpressProductScraper.js  # Main scraper
│   ├── browserController.js         # Puppeteer wrapper
│   │
│   ├── extractors/        # DOM extractors (10 modules)
│   │   ├── basicInfo.js
│   │   ├── images.js
│   │   ├── reviews.js
│   │   ├── variants.js
│   │   └── ...
│   │
│   └── pdf/
│       └── pdfGenerator.js          # PDF catalog
│
├── tests/                 # Test structure (empty)
├── examples/              # Usage examples
│
├── QUICKSTART.md          # 3-step user guide
├── TESTING.md             # Manual testing workflow
├── README.md              # Full documentation
└── CHANGELOG.md           # Version history
```

## Dependencies

```json
{
  "puppeteer": "^21.5.2",  // Browser automation
  "pdfkit": "^0.17.2",     // PDF generation
  "sharp": "^0.34.5"       // Image processing
}
```

**Note:** Uses ES modules (`"type": "module"` in package.json)

## Git Workflow

**Ignored files:**
- `node_modules/`
- `product_*.json` (scraped data)
- `catalog_*.pdf` (generated PDFs)
- `config.js` (user config)
- `.env` (secrets)
- `.claude/`, `openspec/`, `blueprints/` (project-specific)

**Branch naming:** `yurifrl/feat/` or `yurifrl/fix/`

## OpenSpec Status

Active change: `rebuild-dom-scraper`

**Progress:** ~95% complete
- All code implemented
- Documentation complete
- Blocked on manual testing (CAPTCHA)

**Next:** Validate DOM selectors with real AliExpress pages after solving CAPTCHA.
