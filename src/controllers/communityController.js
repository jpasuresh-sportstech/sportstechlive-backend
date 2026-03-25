const Post      = require('../models/Post');
const Challenge = require('../models/Challenge');
const User      = require('../models/User');

// ── GET /api/community/feed ───────────────────────────────────────────────────

exports.getFeed = async (req, res, next) => {
  try {
    const { page = 1, limit = 20 } = req.query;
    const skip = (Number(page) - 1) * Number(limit);

    const posts = await Post.find()
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(Number(limit))
      .populate('author', 'fullName avatar stats')
      .populate('comments.author', 'fullName avatar')
      .lean();

    const enriched = posts.map(p => ({
      ...p,
      likeCount:    p.likes.length,
      commentCount: p.comments.length,
      isLiked:      p.likes.some(id => id.toString() === req.user._id.toString()),
      likes:        undefined   // don't send full array
    }));

    res.json({ success: true, data: enriched, meta: { page: Number(page) } });
  } catch (err) { next(err); }
};

// ── POST /api/community/posts ─────────────────────────────────────────────────

exports.createPost = async (req, res, next) => {
  try {
    const { activity, stats, emoji, workoutId } = req.body;
    if (!activity) return res.status(400).json({ success: false, message: 'activity is required' });

    const post = await Post.create({
      author:  req.user._id,
      activity,
      stats:   stats || '',
      emoji:   emoji || '💪',
      workout: workoutId || null
    });

    const populated = await post.populate('author', 'fullName avatar');
    res.status(201).json({ success: true, data: populated });
  } catch (err) { next(err); }
};

// ── POST /api/community/posts/:id/like ───────────────────────────────────────

exports.toggleLike = async (req, res, next) => {
  try {
    const post = await Post.findById(req.params.id);
    if (!post) return res.status(404).json({ success: false, message: 'Post not found' });

    const idx = post.likes.indexOf(req.user._id);
    const liked = idx === -1;
    if (liked) post.likes.push(req.user._id);
    else        post.likes.splice(idx, 1);
    await post.save();

    res.json({ success: true, data: { liked, likeCount: post.likes.length } });
  } catch (err) { next(err); }
};

// ── POST /api/community/posts/:id/comment ────────────────────────────────────

exports.addComment = async (req, res, next) => {
  try {
    const { text } = req.body;
    if (!text) return res.status(400).json({ success: false, message: 'text is required' });

    const post = await Post.findById(req.params.id);
    if (!post) return res.status(404).json({ success: false, message: 'Post not found' });

    post.comments.push({ author: req.user._id, text });
    await post.save();
    await post.populate('comments.author', 'fullName avatar');

    const added = post.comments[post.comments.length - 1];
    res.status(201).json({ success: true, data: added });
  } catch (err) { next(err); }
};

// ── GET /api/community/challenges ────────────────────────────────────────────

exports.getChallenges = async (req, res, next) => {
  try {
    const challenges = await Challenge.find({ endDate: { $gt: new Date() } })
      .sort({ 'participants': -1 })
      .lean();

    const enriched = challenges.map(c => ({
      ...c,
      participantCount: c.participants.length,
      daysLeft: Math.max(0, Math.ceil((new Date(c.endDate) - new Date()) / 86400000)),
      isJoined: c.participants.some(p => p.user?.toString() === req.user._id.toString()),
      userProgress: c.participants.find(p => p.user?.toString() === req.user._id.toString()) || null,
      participants: undefined
    }));

    res.json({ success: true, data: enriched });
  } catch (err) { next(err); }
};

// ── POST /api/community/challenges/:id/join ───────────────────────────────────

exports.joinChallenge = async (req, res, next) => {
  try {
    const challenge = await Challenge.findById(req.params.id);
    if (!challenge) return res.status(404).json({ success: false, message: 'Challenge not found' });

    const already = challenge.participants.some(p => p.user?.toString() === req.user._id.toString());
    if (already) return res.status(409).json({ success: false, message: 'Already joined' });

    challenge.participants.push({ user: req.user._id });
    await challenge.save();

    res.json({ success: true, message: 'Joined challenge!', data: { participantCount: challenge.participants.length } });
  } catch (err) { next(err); }
};

// ── GET /api/community/leaderboard ───────────────────────────────────────────

exports.getLeaderboard = async (req, res, next) => {
  try {
    const { period = 'week' } = req.query;

    const users = await User.find()
      .sort({ 'stats.points': -1 })
      .limit(50)
      .select('fullName avatar stats')
      .lean();

    const leaderboard = users.map((u, i) => ({
      rank:   i + 1,
      userId: u._id,
      name:   u.fullName,
      avatar: u.avatar,
      points: u.stats.points,
      streak: u.stats.currentStreak,
      isCurrentUser: u._id.toString() === req.user._id.toString()
    }));

    res.json({ success: true, data: leaderboard, meta: { period } });
  } catch (err) { next(err); }
};

// ── GET /api/community/active ─────────────────────────────────────────────────
// Returns users who were active in the last 10 minutes (online presence)

exports.getActiveUsers = async (req, res, next) => {
  try {
    const since = new Date(Date.now() - 10 * 60 * 1000);
    const active = await User.find({ updatedAt: { $gte: since } })
      .select('fullName avatar stats.currentStreak')
      .limit(20)
      .lean();
    res.json({ success: true, data: active });
  } catch (err) { next(err); }
};
