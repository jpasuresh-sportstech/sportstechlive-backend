const Workout     = require('../models/Workout');
const LiveSession = require('../models/LiveSession');

// ── GET /api/home/dashboard ───────────────────────────────────────────────────

exports.getDashboard = async (req, res, next) => {
  try {
    const user = req.user;

    // Live session happening now
    const liveNow = await LiveSession.findOne({ isLiveNow: true }).lean();

    // Upcoming live sessions (next 5)
    const upcoming = await LiveSession.find({
      isLiveNow: false,
      scheduledAt: { $gt: new Date() }
    })
      .sort({ scheduledAt: 1 })
      .limit(5)
      .lean();

    // Trending workouts (top rated)
    const trending = await Workout.find()
      .sort({ rating: -1 })
      .limit(8)
      .select('-exercises -completedBy')
      .lean();

    // Today's plan — 3 workouts recommended for the user
    const todaysPlan = await Workout.find({ category: { $in: ['strength','cardio','hiit'] } })
      .limit(3)
      .select('-exercises -completedBy')
      .lean();

    // Weekly activity (mocked from user stats; a real implementation
    // would aggregate WorkoutLog entries per day)
    const days = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];
    const weeklyActivity = days.map((day, i) => ({
      day,
      minutes: [45, 30, 0, 60, 20, 50, 0][i],
      maxMinutes: 60
    }));

    res.json({
      success: true,
      data: {
        greeting:   getGreeting(),
        user: {
          fullName:       user.fullName,
          avatar:         user.avatar,
          stats:          user.stats,
          weeklyGoalMinutes: user.weeklyGoalMinutes
        },
        liveNow,
        upcoming,
        trending,
        todaysPlan,
        weeklyActivity
      }
    });
  } catch (err) { next(err); }
};

// ── GET /api/home/categories ──────────────────────────────────────────────────

exports.getCategories = async (req, res, next) => {
  try {
    const categories = await Workout.aggregate([
      { $group: { _id: '$category', count: { $sum: 1 } } },
      { $sort: { count: -1 } }
    ]);

    const meta = {
      strength: { name: 'Strength', icon: '🏋️', color: '#00D4FF' },
      cardio:   { name: 'Cardio',   icon: '❤️',  color: '#FF3CAC' },
      yoga:     { name: 'Yoga',     icon: '🧘',  color: '#7B2FBE' },
      hiit:     { name: 'HIIT',     icon: '⚡',  color: '#FFB830' },
      cycling:  { name: 'Cycling',  icon: '🚴',  color: '#FF6B35' },
      stretch:  { name: 'Stretch',  icon: '🤸',  color: '#00FF88' },
      run:      { name: 'Run',      icon: '🏃',  color: '#00D4FF' },
      dance:    { name: 'Dance',    icon: '💃',  color: '#FF3CAC' }
    };

    const result = categories.map(c => ({
      id:    c._id,
      count: c.count,
      ...(meta[c._id] || { name: c._id, icon: '💪', color: '#7B2FBE' })
    }));

    res.json({ success: true, data: result });
  } catch (err) { next(err); }
};

// ── helpers ───────────────────────────────────────────────────────────────────

function getGreeting() {
  const h = new Date().getHours();
  if (h < 12) return 'Good morning';
  if (h < 17) return 'Good afternoon';
  return 'Good evening';
}
