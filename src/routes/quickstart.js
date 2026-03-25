const router = require('express').Router();
const ctrl   = require('../controllers/quickstartController');
const { protect } = require('../middleware/auth');

router.use(protect);
router.post('/start',    ctrl.startWorkout);
router.post('/complete', ctrl.completeSession);
router.get('/recent',    ctrl.getRecent);

module.exports = router;
