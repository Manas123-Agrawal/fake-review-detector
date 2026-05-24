import pickle, numpy as np
from sklearn.linear_model import LogisticRegression
from sklearn.feature_extraction.text import TfidfVectorizer
from sklearn.pipeline import Pipeline

# Minimal seed training data (expand with real datasets like Yelp/Amazon review datasets)
genuine = [
    "Great product, works as described. Happy with the purchase.",
    "Battery life is decent. Not the best but good for the price.",
    "Arrived on time, packaging was fine. Product quality is average.",
    "I've been using this for 3 months, it works well but has minor issues.",
    "Good value for money. It does what it says on the box.",
    "Solid build quality. I've dropped it twice and it still works.",
    "Not perfect but I'm satisfied overall. Would buy again.",
    "Decent product. The size is slightly smaller than I expected.",
]
suspicious = [
    "ABSOLUTELY AMAZING!!! BEST PRODUCT EVER!!! BUY NOW!!!",
    "Five stars! Perfect! Amazing! Love it! Best purchase ever!",
    "WOW WOW WOW this product changed my life completely amazing!!!",
    "Best product on Amazon. Everyone should buy this. 100% recommend!!!",
    "I love this product so much. It is perfect. Perfect perfect perfect.",
    "Amazing quality amazing price amazing shipping amazing everything!!!",
    "This is the best thing I ever bought. I bought 5 for my whole family!",
    "Seller is great, product is great, delivery is great, everything great!",
    "Do yourself a favor and buy this NOW. You will not regret it at all!!!",
    "Top quality! Five stars! Highly recommend to everyone everywhere always!",
]

texts = genuine + suspicious
labels = [0]*len(genuine) + [1]*len(suspicious)

pipeline = Pipeline([
    ('tfidf', TfidfVectorizer(ngram_range=(1,2), max_features=5000, stop_words='english')),
    ('clf', LogisticRegression(max_iter=1000, C=1.0))
])
pipeline.fit(texts, labels)

with open('model.pkl', 'wb') as f:
    pickle.dump(pipeline, f)

print("Model trained and saved.")