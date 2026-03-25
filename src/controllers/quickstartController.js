const QuickstartHistory = require('../models/QuickstartHistory');
const Workout           = require('../models/Workout');

// ── POST /api/quickstart/start ────────────────────────────────────────────────

exports.startWorkout = async (req, res, next) => {
  try {
    const { mode, durationMin, intensity } = req.body;

    const validModes      = ['strength','hiit','cardio','yoga','cycling','stretch','run'];
    const validIntensities = ['Easy','Moderate','Intense','Max'];

    if (!validModes.includes(mode)) {
      return res.status(400).json({ success: false, message: `Invalid mode. Valid: ${validModes.join(', ')}` });
    }
    if (!validIntensities.includes(intensity)) {
      return res.status(400).json({ success: false, message: `Invalid intensity. Valid: ${validIntensities.join(', ')}` });
    }
    if (!durationMin || durationMin < 5 || durationMin > 120) {
      return res.status(400).json({ success: false, message: 'Duration must be 5-120 minutes' });
    }

    // Find a matching workout from the library or return a generated plan
    const match = await Workout.findOne({ category: mode, durationMin: { $lte: durationMin + 10 } })
      .sort({ rating: -1 })
      .select('-completedBy')
      .lean();

    const caloriesBurned = estimateCalories(durationMin, intensity);

    // Save history
    const history = await QuickstartHistory.create({
      user:        req.user._id,
      mode,
      durationMin,
      intensity,
      caloriesBurned
    });

    res.status(201).json({
      success: true,
      data: {
        sessionId:     history._id,
        mode,
        durationMin,
        intensity,
        caloriesBurned,
        matchedWorkout: match || null,
        startedAt:     history.createdAt
      }
    });
  } catch (err) { next(err); }
};

// ── POST /api/quickstart/complete ─────────────────────────────────────────────

exports.completeSession = async (req, res, next) => {
  try {
    const { sessionId } = req.body;
    const session = await QuickstartHistory.findOne({ _id: sessionId, user: req.user._id });
    if (!session) return res.status(404).json({ success: false, message: 'Session not found' });

    // Update user stats
    req.user.stats.workoutsCompleted += 1;
    req.user.stats.totalMinutes      += session.durationMin;
    req.user.stats.caloriesBurned    += session.caloriesBurned;
    req.user.stats.points            += Math.round(session.durationMin * 1.5);
    req.user.stats.currentStreak     += 1;
    if (req.user.stats.currentStreak > req.user.stats.longestStreak) {
      req.user.stats.longestStreak = req.user.stats.currentStreak;
    }
    await req.user.save({ validateBeforeSave: false });

    res.json({
      success: true,
      message: 'Session completed! 🎉',
      data: { updatedStats: req.user.stats }
    });
  } catch (err) { next(err); }
};

// ── GET /api/quickstart/recent ────────────────────────────────────────────────

exports.getRecent = async (req, res, next) => {
  try {
    const history = await QuickstartHistory.find({ user: req.user._id })
      .sort({ createdAt: -1 })
      .limit(10)
      .lean();

    res.json({ success: true, data: history });
  } catch (err) { next(err); }
};

// ── helpers ───────────────────────────────────────────────────────────────────

function estimateCalories(durationMin, intensity) {
  const base = { Easy: 4, Moderate: 6, Intense: 9, Max: 12 };
  return Math.round((base[intensity] || 6) * durationMin);
}
