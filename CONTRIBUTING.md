# Contributing to AliExpress Scraper

Thank you for considering contributing! This guide will help you get started.

## Development Setup

```bash
# Clone the repository
git clone https://github.com/yurifrl/aliexpress-scraper.git
cd aliexpress-scraper

# Install dependencies
bun install

# Create your config
cp config.example.js config.js
# Edit config.js with your product IDs

# Run tests
bun test
```

## Project Structure

```
├── src/
│   ├── aliexpressProductScraper.js  # Main scraper orchestrator
│   ├── browserController.js         # Puppeteer browser management
│   ├── extractors/                  # Data extraction modules (11 total)
│   │   ├── basicInfo.js            # Title, product ID, orders
│   │   ├── images.js               # Product gallery
│   │   ├── reviews.js              # Reviews via API
│   │   ├── variants.js             # SKU options and prices
│   │   └── ...                     # ratings, specs, shipping, etc.
│   └── pdf/                         # PDF generation
│       ├── pdfGenerator.js          # Main PDF orchestrator
│       ├── imageDownloader.js       # Image fetching & conversion
│       └── utils/                   # Layout constants
├── tests/                           # Test suite
├── examples/                        # Usage examples
└── scrape.js                        # CLI entry point
```

## Making Changes

### 1. Create a Feature Branch

```bash
git checkout -b yurifrl/feat/your-feature-name
```

### 2. Write Tests First (TDD)

```javascript
// tests/extractors/newExtractor.test.js
import { test, expect } from "bun:test";
import { extractNewData } from "../../src/extractors/newExtractor.js";

test("extractNewData returns expected format", async () => {
  // ... your test
});
```

### 3. Implement Feature

```javascript
// src/extractors/newExtractor.js
export async function extractNewData(page) {
  // ... your implementation
}
```

### 4. Run Tests

```bash
bun test
```

### 5. Update Documentation

- Add to README.md if user-facing
- Add JSDoc comments to functions
- Update CHANGELOG.md

## Code Style

- Use ES modules (`import/export`)
- Async/await for promises
- Descriptive variable names
- Handle errors gracefully (return empty arrays/objects, not null)
- Add console.warn for non-critical failures
- Throw errors only for critical failures

## Testing Guidelines

- **Unit tests**: Individual extractors, utilities
- **Integration tests**: Full scrape flow
- **E2E tests**: CLI with real products

Run specific tests:
```bash
bun test tests/pdf/imageDownloader.test.js
```

## Adding New Extractors

1. Create extractor in `src/extractors/yourExtractor.js`
2. Write tests in `tests/extractors/yourExtractor.test.js`
3. Add to `src/aliexpressProductScraper.js` imports and Promise.all
4. Update output JSON structure if needed

## Pull Request Process

1. Ensure tests pass: `bun test`
2. Update documentation
3. Update CHANGELOG.md
4. Create PR with clear description
5. Reference any related issues

## Commit Messages

Use conventional commits:

```
feat: add support for product videos
fix: handle missing variant prices
docs: update README installation steps
test: add tests for shipping extractor
```

## Need Help?

- Open an issue for bugs
- Start a discussion for feature ideas
- Check existing issues before creating new ones

## License

By contributing, you agree that your contributions will be licensed under the MIT License.
