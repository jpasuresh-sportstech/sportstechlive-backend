const router = require('express').Router();
const ctrl   = require('../controllers/profileController');
const { protect } = require('../middleware/auth');

router.use(protect);
router.get('/',                    ctrl.getProfile);
router.put('/',                    ctrl.updateProfile);
router.put('/password',            ctrl.changePassword);
router.get('/stats',               ctrl.getStats);
router.get('/achievements',        ctrl.getAchievements);
router.get('/posts',               ctrl.getUserPosts);
router.post('/follow/:userId',     ctrl.toggleFollow);

module.exports = router;
