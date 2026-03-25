const router = require('express').Router();
const ctrl   = require('../controllers/communityController');
const { protect } = require('../middleware/auth');

router.use(protect);
router.get('/feed',                    ctrl.getFeed);
router.get('/active',                  ctrl.getActiveUsers);
router.post('/posts',                  ctrl.createPost);
router.post('/posts/:id/like',         ctrl.toggleLike);
router.post('/posts/:id/comment',      ctrl.addComment);
router.get('/challenges',              ctrl.getChallenges);
router.post('/challenges/:id/join',    ctrl.joinChallenge);
router.get('/leaderboard',             ctrl.getLeaderboard);

module.exports = router;
