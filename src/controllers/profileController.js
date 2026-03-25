const User              = require('../models/User');
const QuickstartHistory = require('../models/QuickstartHistory');
const Post              = require('../models/Post');

// ── GET /api/profile ──────────────────────────────────────────────────────────

exports.getProfile = async (req, res, next) => {
  try {
    const user = await User.findById(req.user._id)
      .populate('following', 'fullName avatar')
      .populate('followers', 'fullName avatar')
      .lean();

    res.json({ success: true, data: user });
  } catch (err) { next(err); }
};

// ── PUT /api/profile ──────────────────────────────────────────────────────────

exports.updateProfile = async (req, res, next) => {
  try {
    const allowed = ['fullName', 'bio', 'level', 'weeklyGoalMinutes', 'pushToken'];
    const updates = {};
    allowed.forEach(f => { if (req.body[f] !== undefined) updates[f] = req.body[f]; });

    const user = await User.findByIdAndUpdate(req.user._id, updates, {
      new: true, runValidators: true
    }).lean();

    res.json({ success: true, data: user });
  } catch (err) { next(err); }
};

// ── PUT /api/profile/password ─────────────────────────────────────────────────

exports.changePassword = async (req, res, next) => {
  try {
    const { currentPassword, newPassword } = req.body;
    if (!currentPassword || !newPassword) {
      return res.status(400).json({ success: false, message: 'Both passwords are required' });
    }
    const user = await User.findById(req.user._id).select('+password');
    if (!(await user.comparePassword(currentPassword))) {
      return res.status(401).json({ success: false, message: 'Current password is incorrect' });
    }
    user.password = newPassword;
    await user.save();
    res.json({ success: true, message: 'Password updated' });
  } catch (err) { next(err); }
};

// ── GET /api/profile/stats ────────────────────────────────────────────────────

exports.getStats = async (req, res, next) => {
  try {
    const { period = 'week' } = req.query;
    const since = periodToDate(period);

    const sessions = await QuickstartHistory.find({
      user: req.user._id,
      createdAt: { $gte: since }
    }).lean();

    const totalMin = sessions.reduce((s, h) => s + h.durationMin, 0);
    const totalCal = sessions.reduce((s, h) => s + h.caloriesBurned, 0);

    // Daily breakdown
    const dailyMap = {};
    sessions.forEach(s => {
      const day = s.createdAt.toISOString().slice(0, 10);
      if (!dailyMap[day]) dailyMap[day] = { minutes: 0, calories: 0, count: 0 };
      dailyMap[day].minutes   += s.durationMin;
      dailyMap[day].calories  += s.caloriesBurned;
      dailyMap[day].count     += 1;
    });

    res.json({
      success: true,
      data: {
        period,
        summary: {
          sessions:    sessions.length,
          totalMinutes:totalMin,
          calories:    totalCal,
          streak:      req.user.stats.currentStreak,
          points:      req.user.stats.points
        },
        daily: dailyMap,
        allTime: req.user.stats
      }
    });
  } catch (err) { next(err); }
};

// ── GET /api/profile/achievements ────────────────────────────────────────────

exports.getAchievements = async (req, res, next) => {
  try {
    res.json({ success: true, data: req.user.achievements });
  } catch (err) { next(err); }
};

// ── GET /api/profile/posts ────────────────────────────────────────────────────

exports.getUserPosts = async (req, res, next) => {
  try {
    const posts = await Post.find({ author: req.user._id })
      .sort({ createdAt: -1 })
      .limit(20)
      .lean();
    res.json({ success: true, data: posts });
  } catch (err) { next(err); }
};

// ── POST /api/profile/follow/:userId ─────────────────────────────────────────

exports.toggleFollow = async (req, res, next) => {
  try {
    if (req.params.userId === req.user._id.toString()) {
      return res.status(400).json({ success: false, message: "You can't follow yourself" });
    }
    const target = await User.findById(req.params.userId);
    if (!target) return res.status(404).json({ success: false, message: 'User not found' });

    const isFollowing = req.user.following.includes(target._id);
    if (isFollowing) {
      req.user.following.pull(target._id);
      target.followers.pull(req.user._id);
    } else {
      req.user.following.push(target._id);
      target.followers.push(req.user._id);
    }
    await Promise.all([
      req.user.save({ validateBeforeSave: false }),
      target.save({ validateBeforeSave: false })
    ]);

    res.json({ success: true, data: { following: !isFollowing } });
  } catch (err) { next(err); }
};

// ── helpers ───────────────────────────────────────────────────────────────────

function periodToDate(period) {
  const d = new Date();
  if (period === 'week')  d.setDate(d.getDate() - 7);
  if (period === 'month') d.setMonth(d.getMonth() - 1);
  if (period === 'year')  d.setFullYear(d.getFullYear() - 1);
  return d;
}
