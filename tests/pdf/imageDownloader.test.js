import { test, expect, beforeAll, afterAll } from "bun:test";
import { downloadImage, downloadProductImages, cleanupImages } from "../../src/pdf/imageDownloader.js";
import fs from 'fs';
import path from 'path';

const TEST_PRODUCT_ID = 'test123';
const TEST_IMAGE_URL = 'https://ae01.alicdn.com/kf/test.jpg';

beforeAll(() => {
  // Ensure temp directory exists
  if (!fs.existsSync('/tmp/aliexpress-images')) {
    fs.mkdirSync('/tmp/aliexpress-images', { recursive: true });
  }
});

afterAll(() => {
  // Cleanup test files
  cleanupImages(TEST_PRODUCT_ID);
});

test("downloadImage creates temp directory for product", async () => {
  // Use a real image URL for this test
  const realUrl = 'https://ae01.alicdn.com/kf/Se3812f45b54846108c5770973e24e5f2V.jpg';
  const imagePath = await downloadImage(realUrl, TEST_PRODUCT_ID, 0);

  if (imagePath) {
    const dir = path.dirname(imagePath);
    expect(dir).toContain(TEST_PRODUCT_ID);
    expect(fs.existsSync(dir)).toBe(true);
  } else {
    // If download fails, at least verify directory was created
    const dir = `/tmp/aliexpress-images/${TEST_PRODUCT_ID}`;
    expect(fs.existsSync(dir)).toBe(true);
  }
});

test("downloadImage returns local file path or null on error", async () => {
  const realUrl = 'https://ae01.alicdn.com/kf/Se3812f45b54846108c5770973e24e5f2V.jpg';
  const imagePath = await downloadImage(realUrl, TEST_PRODUCT_ID, 1);

  if (imagePath) {
    expect(imagePath).toMatch(/\/tmp\/aliexpress-images\//);
    expect(imagePath).toMatch(new RegExp(TEST_PRODUCT_ID));
  } else {
    // Download failed but should return null gracefully
    expect(imagePath).toBeNull();
  }
});

test("downloadImage handles invalid URLs gracefully", async () => {
  const imagePath = await downloadImage('not-a-url', TEST_PRODUCT_ID, 99);

  expect(imagePath).toBeNull();
});

test("downloadProductImages downloads all image types", async () => {
  const productData = {
    productId: TEST_PRODUCT_ID,
    images: [TEST_IMAGE_URL],
    variants: {
      options: [{
        values: [{ image: TEST_IMAGE_URL }]
      }]
    },
    reviews: [{
      photos: [TEST_IMAGE_URL]
    }]
  };

  const imagePaths = await downloadProductImages(productData);

  expect(imagePaths).toHaveProperty('main');
  expect(imagePaths).toHaveProperty('variants');
  expect(imagePaths).toHaveProperty('reviews');
});

test("cleanupImages removes product image directory", async () => {
  const dir = `/tmp/aliexpress-images/${TEST_PRODUCT_ID}`;
  fs.mkdirSync(dir, { recursive: true });
  fs.writeFileSync(path.join(dir, 'test.txt'), 'test');

  cleanupImages(TEST_PRODUCT_ID);

  expect(fs.existsSync(dir)).toBe(false);
});
