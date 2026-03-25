const mongoose = require('mongoose');

const challengeSchema = new mongoose.Schema({
  title:       { type: String, required: true },
  description: { type: String, required: true },
  emoji:       { type: String, default: '🏆' },
  daysTotal:   { type: Number, required: true },
  startDate:   { type: Date, required: true },
  endDate:     { type: Date, required: true },
  gradientColors: [String],
  participants: [{
    user:        { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
    joinedAt:    { type: Date, default: Date.now },
    currentDay:  { type: Number, default: 0 },
    completed:   { type: Boolean, default: false }
  }]
}, { timestamps: true });

module.exports = mongoose.model('Challenge', challengeSchema);
