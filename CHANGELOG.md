# Changelog

## [1.0.0] - 2025-12-21

### Initial Release

Complete DOM-based AliExpress product scraper with PDF export functionality.

### Features
- DOM-based scraping (works with 2025 AliExpress)
- PDF catalog generation with embedded images
- 11 specialized data extractors
- CAPTCHA handling via Chrome remote debugging
- Image format conversion (WEBP/AVIF → JPG)
- Reviews extraction via API endpoint
- Complete product data export (JSON)
- Backward-compatible output format

### Technical Details
- Built on Puppeteer for browser automation
- PDFKit for PDF generation
- Sharp for image conversion
- Modular extractor architecture
- Parallel data extraction
- Comprehensive error handling

---

## [3.0.0] - 2025-12-20 (Development)

### Breaking Changes
- **Complete architecture rewrite**: Moved from `runParams.data` extraction to DOM-based scraping
- **Performance**: Scraping now takes 15-30 seconds per product (vs <5s previously) due to waiting for full JavaScript render
- **Removed dependency**: No longer depends on `aliexpress-product-scraper` v2.x

### Why the Change?
AliExpress removed `window.runParams.data` in 2025, making the previous extraction method obsolete. The new approach waits for full page render and extracts data from the visible DOM.

### Added
- New modular extractor architecture with dedicated modules for each data type
- `BrowserController` class for managing Puppeteer browser lifecycle
- English locale enforcement to prevent PT redirects
- 15-second wait time + `networkidle2` for dynamic content loading
- Image URL conversion from thumbnails to high-resolution (960x960q75)
- Comprehensive error handling with partial data return
- Extractors for:
  - Images
  - Basic info (title, product ID, category, orders)
  - Store information
  - Ratings breakdown
  - Reviews (first page, up to 20)
  - Variants and pricing
  - Specifications
  - Shipping options
  - Description HTML
  - Currency information
  - Quantity data

### Changed
- Browser now launches with Puppeteer directly (no wrapper library)
- Reviews extraction limited to first page (configurable up to 20 reviews)
- All missing data returns empty arrays/objects instead of null
- Critical fields (title, productId, images) throw errors if missing
- Non-critical fields log warnings but allow partial data return

### Maintained
- **100% backward compatibility** with v2.x output JSON format
- Same API signature: `scrape(productId, options)`
- Same options: `reviewsCount`, `filterReviewsBy`, `puppeteerOptions`
- All field names and structure match v2.x exactly

### Notes
- Performance degradation is unavoidable given AliExpress's new architecture
- Scraper is more resilient to AliExpress frontend changes
- Modular extractors make it easier to update specific sections when DOM changes

## [2.0.2] - Previous
- Legacy version using `runParams.data` extraction
- Deprecated due to AliExpress removing the data source
