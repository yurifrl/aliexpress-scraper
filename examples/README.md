# Examples

This directory contains usage examples for the AliExpress scraper.

## Prerequisites

All examples require Chrome with remote debugging:

```bash
/Applications/Google\ Chrome.app/Contents/MacOS/Google\ Chrome \\
  --remote-debugging-port=9222 \\
  --user-data-dir=/tmp/chrome-debug
```

Navigate to an AliExpress product page and solve any CAPTCHA before running examples.

## Running Examples

```bash
# Basic scraping
node examples/basic.js

# Scraping with PDF generation
node examples/with-pdf.js

# Advanced options
node examples/custom-options.js
```

## Examples

### `basic.js`
Simple product scraping with minimal configuration.

### `with-pdf.js`
Scrapes multiple products and generates a PDF catalog.

### `custom-options.js`
Demonstrates advanced configuration:
- Filtering reviews by rating
- Accessing specific variant data
- Custom Puppeteer options

## Notes

- All examples use `browserURL` to connect to existing Chrome
- Modify product IDs to test with different products
- Check console output for progress and results
