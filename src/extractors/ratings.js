export async function extractRatings(page) {
  try {
    const ratings = await page.evaluate(() => {
      const result = {
        totalStar: 5,
        averageStar: '0',
        totalStartCount: 0,
        fiveStarCount: 0,
        fourStarCount: 0,
        threeStarCount: 0,
        twoStarCount: 0,
        oneStarCount: 0
      };

      // Find average rating
      const avgRating = document.querySelector('[class*="average"], [class*="rating"] [class*="star"]');
      if (avgRating) {
        const match = avgRating.textContent.match(/(\d+\.?\d*)/);
        if (match) {
          result.averageStar = match[1];
        }
      }

      // Find total rating count
      const totalText = document.body.innerText.match(/(\d+[\d,]*)\s*(?:rating|review)s?/i);
      if (totalText) {
        result.totalStartCount = parseInt(totalText[1].replace(/,/g, ''), 10);
      }

      // Find star breakdown (5-star, 4-star, etc.)
      const starElements = document.querySelectorAll('[class*="rating-star"], [class*="review-star"]');
      starElements.forEach(el => {
        const text = el.textContent;
        const fiveStar = text.match(/5\s*star[s]?[:\s]+(\d+)/i);
        const fourStar = text.match(/4\s*star[s]?[:\s]+(\d+)/i);
        const threeStar = text.match(/3\s*star[s]?[:\s]+(\d+)/i);
        const twoStar = text.match(/2\s*star[s]?[:\s]+(\d+)/i);
        const oneStar = text.match(/1\s*star[s]?[:\s]+(\d+)/i);

        if (fiveStar) result.fiveStarCount = parseInt(fiveStar[1], 10);
        if (fourStar) result.fourStarCount = parseInt(fourStar[1], 10);
        if (threeStar) result.threeStarCount = parseInt(threeStar[1], 10);
        if (twoStar) result.twoStarCount = parseInt(twoStar[1], 10);
        if (oneStar) result.oneStarCount = parseInt(oneStar[1], 10);
      });

      return result;
    });

    return ratings;
  } catch (error) {
    console.warn('Failed to extract ratings:', error.message);
    return {
      totalStar: 5,
      averageStar: '0',
      totalStartCount: 0,
      fiveStarCount: 0,
      fourStarCount: 0,
      threeStarCount: 0,
      twoStarCount: 0,
      oneStarCount: 0
    };
  }
}
