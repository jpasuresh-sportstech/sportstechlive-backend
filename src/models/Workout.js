const mongoose = require('mongoose');

const workoutSchema = new mongoose.Schema({
  title:       { type: String, required: true },
  description: { type: String, default: '' },
  trainer:     { type: String, required: true },
  category:    { type: String, required: true },   // strength, cardio, yoga, hiit, cycling, stretch
  difficulty:  { type: String, enum: ['Beginner','Intermediate','Advanced'], required: true },
  durationMin: { type: Number, required: true },
  calories:    { type: Number, required: true },
  rating:      { type: Number, default: 0, min: 0, max: 5 },
  ratingCount: { type: Number, default: 0 },
  thumbnail:   { type: String, default: null },
  videoUrl:    { type: String, default: null },
  gradientColors: [String],
  equipment:   [String],   // e.g. ['dumbbells','resistance bands']
  tags:        [String],
  exercises: [{
    name:       String,
    sets:       Number,
    reps:       String,   // "10-12" or "30 sec"
    restSec:    Number
  }],
  completedBy: [{ type: mongoose.Schema.Types.ObjectId, ref: 'User' }]
}, { timestamps: true });

workoutSchema.index({ category: 1, difficulty: 1 });
workoutSchema.index({ title: 'text', description: 'text', trainer: 'text' });

module.exports = mongoose.model('Workout', workoutSchema);
