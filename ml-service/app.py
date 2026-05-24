import os, pickle, re, numpy as np
from flask import Flask, request, jsonify
from flask_cors import CORS
from collections import Counter
from dotenv import load_dotenv
import google.generativeai as genai

load_dotenv()
app = Flask(__name__)
CORS(app)

with open('model.pkl', 'rb') as f:
    model = pickle.load(f)

genai.configure(api_key=os.getenv('GEMINI_API_KEY'))

# ── Whitelist — normal words anyone uses, never flag these ─────────────────────
WHITELIST = {
    'product', 'quality', 'good', 'great', 'nice', 'well', 'work', 'works',
    'would', 'could', 'very', 'really', 'using', 'used', 'time', 'price',
    'value', 'money', 'delivery', 'shipping', 'arrived', 'package', 'item',
    'customer', 'support', 'service', 'ordered', 'received', 'purchase',
    'bought', 'happy', 'satisfied', 'recommend', 'love', 'like', 'need',
    'also', 'even', 'just', 'much', 'more', 'than', 'that', 'this', 'with',
    'from', 'have', 'been', 'they', 'their', 'will', 'overall', 'highly',
    'perfect', 'excellent', 'amazing', 'awesome', 'boat', 'brand', 'color',
    'size', 'look', 'feel', 'easy', 'best', 'better', 'super', 'fast',
    'came', 'came', 'looks', 'sound', 'battery', 'charge', 'working',
    'still', 'after', 'days', 'weeks', 'months', 'years', 'bought', 'gave',
    'gives', 'given', 'found', 'find', 'think', 'thought', 'bought', 'said',
    'says', 'went', 'goes', 'come', 'comes', 'make', 'makes', 'made',
    'take', 'took', 'taken', 'give', 'given', 'high', 'love', 'liked',
    'seems', 'seemed', 'looked', 'feels', 'felt', 'sounded', 'sounds',
}

# ── Pattern detectors ──────────────────────────────────────────────────────────

def detect_repetitive_phrases(reviews):
    """Only flag truly unusual words repeated across many reviews."""
    all_words = []
    for r in reviews:
        # count each word only once per review (unique per review)
        unique_words = set(re.findall(r'\b[a-zA-Z]{6,}\b', r.lower()))
        all_words.extend(unique_words)

    counts = Counter(all_words)
    # must appear in at least 60% of reviews AND not be a normal word
    threshold = max(5, int(len(reviews) * 0.6))

    repeated = [
        w for w, c in counts.items()
        if c >= threshold
        and w not in WHITELIST
        and len(w) > 6
    ]
    return repeated[:6]

def detect_sentiment_imbalance(reviews, probs):
    """Flag only if 90%+ reviews are extremely positive — very strict."""
    high_positive = sum(1 for p in probs if p[0] > 0.85)
    ratio = high_positive / len(reviews) if reviews else 0
    return ratio > 0.90  # was 0.75, now 0.90 — much stricter

def detect_generic_patterns(reviews):
    """Detect copy-paste template reviews — strict patterns only."""
    generic_phrases = [
        r'\bbest product ever\b',
        r'\bperfect\b.{0,20}\bperfect\b',
        r'\bwow\b.{0,20}\bwow\b',
        r'\bchanged my life\b',
        r'\bmust buy\b.{0,20}\bmust buy\b',
        r'\b5 stars\b.{0,20}\b5 stars\b',
        r'\bamazing\b.{0,15}\bamazing\b.{0,15}\bamazing\b',  # amazing 3+ times
        r'\bbest\b.{0,10}\bbest\b.{0,10}\bbest\b',          # best 3+ times
    ]
    flagged = 0
    for r in reviews:
        for pat in generic_phrases:
            if re.search(pat, r.lower()):
                flagged += 1
                break
    return flagged / len(reviews) if reviews else 0

def detect_short_vague(reviews):
    """Reviews under 5 words are suspicious — stricter threshold."""
    short = [r for r in reviews if len(r.split()) < 5]
    return len(short) / len(reviews) if reviews else 0

def detect_exclamation_spam(reviews):
    """Only flag if 4+ exclamation marks — not just 3."""
    spammy = [r for r in reviews if r.count('!') >= 4]
    return len(spammy) / len(reviews) if reviews else 0

# ── Gemini explanation ─────────────────────────────────────────────────────────

def get_gemini_explanation(stats: dict) -> str:
    try:
        prompt = f"""
You are an AI review analyst. Based on the following analysis statistics, write a clear 3-5 sentence
human-readable explanation of why these product reviews may be suspicious or trustworthy.
Use phrases like "likely suspicious" or "possibly inauthentic" — never say "definitely fake".
Be fair — most real reviews use positive words, so don't flag normal enthusiasm.
Only flag genuinely unusual patterns like copy-paste templates, extreme repetition, or bot-like behavior.

Stats:
- Total reviews analyzed: {stats['total']}
- Suspicious (model flagged): {stats['suspicious_pct']:.1f}%
- Genuine (model flagged): {stats['genuine_pct']:.1f}%
- Unusual repeated phrases: {', '.join(stats['repetitive_words'][:5]) if stats['repetitive_words'] else 'none found'}
- Sentiment imbalance (90%+ extremely positive): {'yes' if stats['sentiment_imbalance'] else 'no'}
- Generic/template language ratio: {stats['generic_ratio']:.0%}
- Very short/vague review ratio: {stats['short_vague_ratio']:.0%}
- Exclamation spam ratio: {stats['exclamation_ratio']:.0%}
- Trust score: {stats['trust_score']}/100

Explain in plain English what patterns you found and what they suggest.
Be balanced and avoid over-claiming certainty.
"""
        gemini = genai.GenerativeModel('gemini-1.5-flash')
        resp = gemini.generate_content(prompt)
        return resp.text.strip()
    except Exception as e:
        return f"Analysis complete. {stats['suspicious_pct']:.0f}% of reviews show patterns that may indicate inauthentic content. Trust score: {stats['trust_score']}/100."

# ── Main endpoint ──────────────────────────────────────────────────────────────

@app.route('/analyze', methods=['POST'])
def analyze():
    data = request.get_json()
    reviews = data.get('reviews', [])
    if not reviews:
        return jsonify({'error': 'No reviews provided'}), 400

    texts = [r.get('text', '') for r in reviews if r.get('text', '').strip()]
    if not texts:
        return jsonify({'error': 'No valid review text'}), 400

    probs = model.predict_proba(texts)
    predictions = model.predict(texts)

    genuine_count = int(np.sum(predictions == 0))
    suspicious_count = int(np.sum(predictions == 1))
    total = len(texts)

    genuine_pct = (genuine_count / total) * 100
    suspicious_pct = (suspicious_count / total) * 100

    generic_ratio = detect_generic_patterns(texts)
    short_vague_ratio = detect_short_vague(texts)
    exclamation_ratio = detect_exclamation_spam(texts)
    repetitive_words = detect_repetitive_phrases(texts)
    sentiment_imbalance = detect_sentiment_imbalance(texts, probs)

    # Trust score calculation
    trust_score = 100
    trust_score -= suspicious_pct * 0.5
    trust_score -= generic_ratio * 15
    trust_score -= short_vague_ratio * 8
    trust_score -= exclamation_ratio * 8
    trust_score -= (8 if sentiment_imbalance else 0)
    trust_score = max(0, min(100, round(trust_score)))

    stats = {
        'total': total,
        'genuine_pct': genuine_pct,
        'suspicious_pct': suspicious_pct,
        'generic_ratio': generic_ratio,
        'short_vague_ratio': short_vague_ratio,
        'exclamation_ratio': exclamation_ratio,
        'repetitive_words': repetitive_words,
        'sentiment_imbalance': sentiment_imbalance,
        'trust_score': trust_score,
    }

    explanation = get_gemini_explanation(stats)

    # Per-review details
    review_details = []
    for i, (text, pred, prob) in enumerate(zip(texts, predictions, probs)):
        review_details.append({
            'index': i,
            'text': text[:200],
            'label': 'suspicious' if pred == 1 else 'genuine',
            'confidence': round(float(max(prob)) * 100, 1),
            'suspicious_prob': round(float(prob[1]) * 100, 1),
            'genuine_prob': round(float(prob[0]) * 100, 1),
        })

    # Detected reasons — stricter thresholds
    detected_reasons = []
    if suspicious_pct > 60:
        detected_reasons.append("High proportion of likely suspicious reviews")
    if sentiment_imbalance:
        detected_reasons.append("Extreme sentiment imbalance — 90%+ reviews are overwhelmingly positive")
    if generic_ratio > 0.4:
        detected_reasons.append("Many reviews appear to use copy-paste template language")
    if exclamation_ratio > 0.3:
        detected_reasons.append("Spam-like punctuation patterns detected (excessive exclamation marks)")
    if short_vague_ratio > 0.4:
        detected_reasons.append("High ratio of very short, vague reviews lacking any detail")
    if repetitive_words:
        detected_reasons.append(f"Unusual non-standard phrases repeated across reviews: {', '.join(repetitive_words[:4])}")

    return jsonify({
        'trust_score': trust_score,
        'genuine_pct': round(genuine_pct, 1),
        'suspicious_pct': round(suspicious_pct, 1),
        'total_reviews': total,
        'genuine_count': genuine_count,
        'suspicious_count': suspicious_count,
        'detected_reasons': detected_reasons,
        'explanation': explanation,
        'repetitive_words': repetitive_words,
        'pattern_scores': {
            'generic_ratio': round(generic_ratio * 100, 1),
            'short_vague_ratio': round(short_vague_ratio * 100, 1),
            'exclamation_ratio': round(exclamation_ratio * 100, 1),
            'sentiment_imbalance': sentiment_imbalance,
        },
        'reviews': review_details,
    })

@app.route('/health', methods=['GET'])
def health():
    return jsonify({'status': 'ok', 'model': 'TF-IDF + Logistic Regression'})

if __name__ == '__main__':
    app.run(port=5001, debug=True)
