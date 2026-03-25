const router = require('express').Router();
const { body } = require('express-validator');
const ctrl = require('../controllers/authController');
const { protect } = require('../middleware/auth');

const validateSignup = [
  body('fullName').trim().notEmpty().withMessage('Full name is required'),
  body('email').isEmail().withMessage('Valid email is required'),
  body('password').isLength({ min: 6 }).withMessage('Password must be at least 6 characters')
];

const validateLogin = [
  body('email').isEmail().withMessage('Valid email is required'),
  body('password').notEmpty().withMessage('Password is required')
];

router.post('/signup',          validateSignup, ctrl.signup);
router.post('/login',           validateLogin,  ctrl.login);
router.post('/refresh',                         ctrl.refresh);
router.post('/logout',          protect,        ctrl.logout);
router.post('/forgot-password', body('email').isEmail(), ctrl.forgotPassword);

module.exports = router;
