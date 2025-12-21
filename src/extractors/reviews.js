export async function extractReviews(page, options = {}) {
  const reviewsCount = options.reviewsCount || 20;
  const filterBy = options.filterReviewsBy || 'all';
  const productId = options.productId;

  if (!productId) {
    console.warn('No productId provided for reviews extraction');
    return [];
  }

  try {
    // Use the reviews API endpoint (same as original library)
    const COUNT_PER_PAGE = 20;
    const allReviews = [];
    const totalPages = Math.min(Math.ceil(reviewsCount / COUNT_PER_PAGE), 5);

    for (let currentPage = 1; currentPage <= totalPages; currentPage++) {
      const reviewUrl = `https://feedback.aliexpress.com/pc/searchEvaluation.do?productId=${productId}&page=${currentPage}&pageSize=${COUNT_PER_PAGE}&filter=${filterBy}`;

      const reviewData = await page.evaluate(async (url) => {
        const response = await fetch(url);
        return await response.json();
      }, reviewUrl);

      const reviews = reviewData?.data?.evaViewList || [];

      if (!reviews || reviews.length === 0) {
        break;
      }

      reviews.forEach((review) => {
        if (allReviews.length >= reviewsCount) return;

        const gender = review.buyerGender === 'M' ? 'male' : 'female';

        const reviewData = {
          anonymous: review.anonymous,
          name: review.buyerName || 'AliExpress Shopper',
          displayName: review.buyerName || 'AliExpress Shopper',
          gender: gender,
          country: review.buyerCountry || '',
          rating: review?.buyerEval ? review.buyerEval / 20 : 5,
          info: review.skuInfo || '',
          date: review.evalDate || '',
          content: review.buyerFeedback || '',
          photos: review.images || [],
          thumbnails: review.thumbnails || []
        };

        allReviews.push(reviewData);
      });
    }

    return allReviews;
  } catch (error) {
    console.warn('Failed to extract reviews:', error.message);
    return [];
  }
}
