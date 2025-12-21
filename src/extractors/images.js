export async function extractImages(page) {
  try {
    const images = await page.evaluate(() => {
      const urls = [];

      // Find main product gallery/slider
      const gallery = document.querySelector('[class*="gallery"], [class*="image-view"], [class*="ImageView"], [class*="slider"]');

      if (gallery) {
        const imageElements = gallery.querySelectorAll('img[src*="/kf/"]');

        imageElements.forEach(img => {
          let src = img.src || img.getAttribute('src');
          if (!src || !src.includes('/kf/')) return;

          // Clean up the URL to get base image URL
          // Remove all the format/size suffixes that AliExpress adds
          let cleanUrl = src
            .replace(/_\d+x\d+q?\d*\.jpg_\.avif?$/i, '')
            .replace(/_\d+x\d+q?\d*\.jpg_\.avi$/i, '')
            .replace(/_\d+x\d+\.png_\.avif?$/i, '')
            .replace(/_\d+x\d+q?\d*\.jpg$/i, '')
            .replace(/_\d+x\d+\.png$/i, '')
            .replace(/\.avif$/i, '')
            .replace(/\.webp$/i, '');

          // Extract the base /kf/ URL (before any size/format suffix)
          const kfMatch = cleanUrl.match(/(https?:\/\/[^\/]+\/kf\/[A-Za-z0-9]+)/);
          if (!kfMatch) return;

          let baseUrl = kfMatch[1];

          // Determine if it's JPG or PNG based on original
          const isPng = src.match(/\.png/i) && !src.match(/\.jpe?g/i);

          // Create high-res image URL (don't add extension if already present)
          let highRes;
          if (baseUrl.match(/\.(jpe?g|png)$/i)) {
            highRes = baseUrl; // Already has extension
          } else {
            highRes = isPng ? `${baseUrl}.png` : `${baseUrl}.jpg`;
          }

          if (!urls.includes(highRes)) {
            urls.push(highRes);
          }
        });
      }

      return urls;
    });

    return images.length > 0 ? images : [];
  } catch (error) {
    console.warn('Failed to extract images:', error.message);
    return [];
  }
}
