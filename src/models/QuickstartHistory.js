const mongoose = require('mongoose');

const quickstartHistorySchema = new mongoose.Schema({
  user:        { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  mode:        { type: String, required: true },       // strength, hiit, cardio …
  durationMin: { type: Number, required: true },
  intensity:   { type: String, required: true },       // Easy, Moderate, Intense, Max
  completedAt: { type: Date, default: Date.now },
  caloriesBurned: { type: Number, default: 0 }
}, { timestamps: true });

module.exports = mongoose.model('QuickstartHistory', quickstartHistorySchema);
