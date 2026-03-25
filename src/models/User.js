const mongoose = require('mongoose');
const bcrypt   = require('bcryptjs');

const userSchema = new mongoose.Schema({
  fullName:  { type: String, required: true, trim: true },
  email:     { type: String, required: true, unique: true, lowercase: true, trim: true },
  password:  { type: String, required: true, minlength: 6, select: false },
  avatar:    { type: String, default: null },
  bio:       { type: String, default: '' },
  level:     { type: String, enum: ['beginner','intermediate','advanced'], default: 'beginner' },
  stats: {
    workoutsCompleted: { type: Number, default: 0 },
    totalMinutes:      { type: Number, default: 0 },
    caloriesBurned:    { type: Number, default: 0 },
    currentStreak:     { type: Number, default: 0 },
    longestStreak:     { type: Number, default: 0 },
    points:            { type: Number, default: 0 }
  },
  weeklyGoalMinutes: { type: Number, default: 400 },
  following:  [{ type: mongoose.Schema.Types.ObjectId, ref: 'User' }],
  followers:  [{ type: mongoose.Schema.Types.ObjectId, ref: 'User' }],
  achievements: [{
    id:          String,
    title:       String,
    description: String,
    emoji:       String,
    unlockedAt:  { type: Date, default: Date.now }
  }],
  pushToken:   { type: String, default: null },
  refreshToken:{ type: String, select: false }
}, { timestamps: true });

// Hash password before save
userSchema.pre('save', async function (next) {
  if (!this.isModified('password')) return next();
  this.password = await bcrypt.hash(this.password, 12);
  next();
});

userSchema.methods.comparePassword = function (candidate) {
  return bcrypt.compare(candidate, this.password);
};

userSchema.methods.toPublic = function () {
  const obj = this.toObject();
  delete obj.password;
  delete obj.refreshToken;
  delete obj.__v;
  return obj;
};

module.exports = mongoose.model('User', userSchema);
