const router = require('express').Router();
const ctrl   = require('../controllers/homeController');
const { protect } = require('../middleware/auth');

router.use(protect);
router.get('/dashboard',  ctrl.getDashboard);
router.get('/categories', ctrl.getCategories);

module.exports = router;
