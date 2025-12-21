import fs from 'fs';
import path from 'path';
import sharp from 'sharp';

const IMAGES_DIR = './images';

export async function downloadImage(url, productId, index) {
  if (!url || typeof url !== 'string' || !url.startsWith('http')) {
    return null;
  }

  // PDFKit only supports JPG/PNG - skip AVIF/WEBP
  if (url.includes('.avif') || url.includes('.webp')) {
    // Try to convert URL to JPG version
    url = url.replace(/\.(avif|webp)$/i, '.jpg').replace(/_\.(avif|webp)$/i, '.jpg');
  }

  try {
    // Create images directory
    if (!fs.existsSync(IMAGES_DIR)) {
      fs.mkdirSync(IMAGES_DIR, { recursive: true });
    }

    // Determine file extension from URL
    const ext = url.match(/\.(jpg|jpeg|png)$/i)?.[1] || 'jpg';
    const filename = `${productId}_${index}.${ext}`;
    const filepath = path.join(IMAGES_DIR, filename);

    // Download image
    const response = await fetch(url);
    if (!response.ok) {
      throw new Error(`HTTP ${response.status}`);
    }

    const arrayBuffer = await response.arrayBuffer();
    let buffer = Buffer.from(arrayBuffer);

    // Convert to JPG if it's WEBP/AVIF (PDFKit doesn't support them)
    try {
      const convertedBuffer = await sharp(buffer)
        .jpeg({ quality: 85 })
        .toBuffer();

      // Update filepath to always be .jpg
      const jpgFilepath = filepath.replace(/\.(png|webp|avif)$/i, '.jpg');
      fs.writeFileSync(jpgFilepath, convertedBuffer);

      console.log(`    ✓ Downloaded: ${path.basename(jpgFilepath)} (${(convertedBuffer.length / 1024).toFixed(1)}KB)`);
      return jpgFilepath;
    } catch (conversionError) {
      // If sharp fails, just save original
      fs.writeFileSync(filepath, buffer);
      console.log(`    ✓ Downloaded: ${filename} (${(buffer.length / 1024).toFixed(1)}KB)`);
      return filepath;
    }
  } catch (error) {
    console.warn(`    ✗ Failed: ${url.substring(0, 60)}... - ${error.message}`);
    return null;
  }
}

export async function downloadProductImages(productData) {
  const productId = productData.productId;
  const imagePaths = {
    main: [],
    variants: [],
    reviews: []
  };

  // Download main product images
  if (productData.images && Array.isArray(productData.images)) {
    for (let i = 0; i < productData.images.length; i++) {
      const localPath = await downloadImage(productData.images[i], productId, `main_${i}`);
      if (localPath) {
        imagePaths.main.push(localPath);
      }
    }
  }

  // Download variant images
  if (productData.variants?.options) {
    let variantIndex = 0;
    for (const option of productData.variants.options) {
      if (option.values) {
        for (const value of option.values) {
          if (value.image) {
            const localPath = await downloadImage(value.image, productId, `variant_${variantIndex}`);
            if (localPath) {
              imagePaths.variants.push(localPath);
            }
            variantIndex++;
          }
        }
      }
    }
  }

  // Download review photos
  if (productData.reviews && Array.isArray(productData.reviews)) {
    let reviewPhotoIndex = 0;
    for (const review of productData.reviews) {
      if (review.photos && Array.isArray(review.photos)) {
        for (const photoUrl of review.photos) {
          const localPath = await downloadImage(photoUrl, productId, `review_${reviewPhotoIndex}`);
          if (localPath) {
            imagePaths.reviews.push(localPath);
          }
          reviewPhotoIndex++;
        }
      }
    }
  }

  return imagePaths;
}

export function cleanupImages(productId) {
  // Clean up specific product images
  if (fs.existsSync(IMAGES_DIR)) {
    const files = fs.readdirSync(IMAGES_DIR);
    files.forEach(file => {
      if (file.startsWith(`${productId}_`)) {
        fs.unlinkSync(path.join(IMAGES_DIR, file));
      }
    });
  }
}

export function cleanupAllImages() {
  if (fs.existsSync(IMAGES_DIR)) {
    fs.rmSync(IMAGES_DIR, { recursive: true, force: true });
  }
}
