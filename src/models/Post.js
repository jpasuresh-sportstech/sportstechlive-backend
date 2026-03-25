const mongoose = require('mongoose');

const postSchema = new mongoose.Schema({
  author:   { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  activity: { type: String, required: true },   // "Crushed a 45-min HIIT session 🔥"
  stats:    { type: String, default: '' },       // "542 cal · 8.2 km"
  emoji:    { type: String, default: '💪' },
  workout:  { type: mongoose.Schema.Types.ObjectId, ref: 'Workout', default: null },
  image:    { type: String, default: null },
  likes:    [{ type: mongoose.Schema.Types.ObjectId, ref: 'User' }],
  comments: [{
    author:    { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
    text:      String,
    createdAt: { type: Date, default: Date.now }
  }]
}, { timestamps: true });

module.exports = mongoose.model('Post', postSchema);
