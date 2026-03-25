const router = require('express').Router();
const ctrl   = require('../controllers/workoutsController');
const { protect } = require('../middleware/auth');

router.use(protect);
router.get('/',               ctrl.getWorkouts);
router.get('/:id',            ctrl.getWorkout);
router.post('/:id/complete',  ctrl.completeWorkout);
router.post('/:id/rate',      ctrl.rateWorkout);

module.exports = router;
