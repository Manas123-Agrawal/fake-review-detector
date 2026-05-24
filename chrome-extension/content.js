function extractReviews() {

  const reviews = [];

  document.querySelectorAll("[data-hook='review']").forEach((review) => {

    const text = review.innerText;

    if (text) {
      reviews.push(text);
    }
  });

  return reviews;
}

chrome.runtime.onMessage.addListener((msg, sender, sendResponse) => {

  if (msg.action === "extract_reviews") {

    const reviews = extractReviews();

    console.log("Extracted:", reviews);

    sendResponse({ reviews });
  }
});