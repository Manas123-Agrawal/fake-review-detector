const mongoose = require('mongoose');

const AnalysisSchema = new mongoose.Schema({
  userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
  source: { type: String, default: 'extension' },  // 'extension' | 'api'
  productUrl: String,
  productName: String,
  trustScore: Number,
  genuinePct: Number,
  suspiciousPct: Number,
  totalReviews: Number,
  detectedReasons: [String],
  explanation: String,
  patternScores: Object,
  repetitiveWords: [String],
  reviews: Array,
  createdAt: { type: Date, default: Date.now }
});

module.exports = mongoose.model('Analysis', AnalysisSchema);