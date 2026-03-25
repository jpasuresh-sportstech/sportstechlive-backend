const Workout = require('../models/Workout');

// ── GET /api/workouts ─────────────────────────────────────────────────────────

exports.getWorkouts = async (req, res, next) => {
  try {
    const {
      category, difficulty, q,
      minDuration, maxDuration,
      sort = 'rating',
      page = 1, limit = 12
    } = req.query;

    const filter = {};
    if (category)                     filter.category   = category;
    if (difficulty)                   filter.difficulty = difficulty;
    if (minDuration || maxDuration) {
      filter.durationMin = {};
      if (minDuration) filter.durationMin.$gte = Number(minDuration);
      if (maxDuration) filter.durationMin.$lte = Number(maxDuration);
    }
    if (q) filter.$text = { $search: q };

    const sortMap = { rating: { rating: -1 }, newest: { createdAt: -1 }, popular: { 'completedBy': -1 } };
    const sortOpt = sortMap[sort] || { rating: -1 };

    const skip  = (Number(page) - 1) * Number(limit);
    const total = await Workout.countDocuments(filter);
    const items = await Workout.find(filter)
      .sort(sortOpt)
      .skip(skip)
      .limit(Number(limit))
      .select('-exercises -completedBy')
      .lean();

    res.json({
      success: true,
      data: items,
      meta: { total, page: Number(page), pages: Math.ceil(total / limit) }
    });
  } catch (err) { next(err); }
};

// ── GET /api/workouts/:id ─────────────────────────────────────────────────────

exports.getWorkout = async (req, res, next) => {
  try {
    const workout = await Workout.findById(req.params.id).lean();
    if (!workout) return res.status(404).json({ success: false, message: 'Workout not found' });
    res.json({ success: true, data: workout });
  } catch (err) { next(err); }
};

// ── POST /api/workouts/:id/complete ──────────────────────────────────────────

exports.completeWorkout = async (req, res, next) => {
  try {
    const workout = await Workout.findById(req.params.id);
    if (!workout) return res.status(404).json({ success: false, message: 'Workout not found' });

    const alreadyDone = workout.completedBy.includes(req.user._id);
    if (!alreadyDone) {
      workout.completedBy.push(req.user._id);
      await workout.save();

      // Update user stats
      req.user.stats.workoutsCompleted += 1;
      req.user.stats.totalMinutes      += workout.durationMin;
      req.user.stats.caloriesBurned    += workout.calories;
      req.user.stats.points            += Math.round(workout.durationMin * 1.5);
      await req.user.save({ validateBeforeSave: false });
    }

    res.json({ success: true, message: 'Workout marked complete', data: req.user.stats });
  } catch (err) { next(err); }
};

// ── POST /api/workouts/:id/rate ───────────────────────────────────────────────

exports.rateWorkout = async (req, res, next) => {
  try {
    const { rating } = req.body;
    if (!rating || rating < 1 || rating > 5) {
      return res.status(400).json({ success: false, message: 'Rating must be 1-5' });
    }
    const workout = await Workout.findById(req.params.id);
    if (!workout) return res.status(404).json({ success: false, message: 'Workout not found' });

    const newCount = workout.ratingCount + 1;
    workout.rating = parseFloat(((workout.rating * workout.ratingCount + rating) / newCount).toFixed(1));
    workout.ratingCount = newCount;
    await workout.save();

    res.json({ success: true, data: { rating: workout.rating, ratingCount: workout.ratingCount } });
  } catch (err) { next(err); }
};
