const express = require('express');
const axios = require('axios');
const Analysis = require('../models/Analysis');
const auth = require('../middleware/auth');
const router = express.Router();

router.post('/', auth, async (req, res) => {
  try {
    const { reviews, productUrl, productName, source = 'extension', ratings } = req.body;
    if (!reviews || !Array.isArray(reviews) || reviews.length === 0)
      return res.status(400).json({ error: 'reviews array is required' });

    const mlRes = await axios.post(`${process.env.ML_SERVICE_URL}/analyze`, { reviews, ratings });
    const result = mlRes.data;

    const doc = await Analysis.create({
      userId: req.user.id,
      source, productUrl, productName,
      trustScore: result.trust_score,
      genuinePct: result.genuine_pct,
      suspiciousPct: result.suspicious_pct,
      totalReviews: result.total_reviews,
      detectedReasons: result.detected_reasons,
      explanation: result.explanation,
      patternScores: result.pattern_scores,
      repetitiveWords: result.repetitive_words,
      reviews: result.reviews,
    });

    res.json({ ...result, _id: doc._id });
  } catch (err) {
    res.status(500).json({ error: 'Analysis failed', detail: err.message });
  }
});

router.get('/history', auth, async (req, res) => {
  try {
    const analyses = await Analysis.find({ userId: req.user.id })
      .sort({ createdAt: -1 })
      .limit(20)
      .select('-reviews');
    res.json(analyses);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

router.get('/:id', auth, async (req, res) => {
  const doc = await Analysis.findOne({ _id: req.params.id, userId: req.user.id });
  if (!doc) return res.status(404).json({ error: 'Not found' });
  res.json(doc);
});

module.exports = router;