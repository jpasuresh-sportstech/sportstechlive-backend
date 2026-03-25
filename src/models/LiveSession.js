const mongoose = require('mongoose');

const liveSessionSchema = new mongoose.Schema({
  title:       { type: String, required: true },
  trainer:     { type: String, required: true },
  category:    { type: String, required: true },
  durationMin: { type: Number, required: true },
  scheduledAt: { type: Date, required: true },
  isLiveNow:   { type: Boolean, default: false },
  participants:{ type: Number, default: 0 },
  maxParticipants: { type: Number, default: 500 },
  thumbnail:   { type: String, default: null },
  streamUrl:   { type: String, default: null },
  gradientColors: [String],
  joinedUsers: [{ type: mongoose.Schema.Types.ObjectId, ref: 'User' }]
}, { timestamps: true });

module.exports = mongoose.model('LiveSession', liveSessionSchema);
