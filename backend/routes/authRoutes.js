const express = require('express');
const { body } = require('express-validator');
const authController = require('../controllers/authController');
const { authenticate } = require('../middleware/authMiddleware');
const { handleValidationErrors } = require('../middleware/validateMiddleware');

const router = express.Router();

router.post(
  '/register',
  [
    body('full_name').trim().isLength({ min: 2, max: 120 }).withMessage('Full name must be 2-120 characters.'),
    body('email').trim().isEmail().withMessage('Please provide a valid email address.').normalizeEmail(),
    body('password').isLength({ min: 8 }).withMessage('Password must be at least 8 characters long.'),
    handleValidationErrors,
  ],
  authController.register
);

router.post(
  '/login',
  [
    body('email').trim().isEmail().withMessage('Please provide a valid email address.').normalizeEmail(),
    body('password').notEmpty().withMessage('Password is required.'),
    handleValidationErrors,
  ],
  authController.login
);

router.post(
  '/forgot-password',
  [
    body('email').trim().isEmail().withMessage('Please provide a valid email address.'),
    handleValidationErrors,
  ],
  authController.forgotPassword
);

router.get('/me', authenticate, authController.getMe);

router.put(
  '/profile',
  authenticate,
  [
    body('full_name').optional().trim().isLength({ min: 2, max: 120 }).withMessage('Full name must be 2-120 characters.'),
    body('currency_preference').optional().isIn(['INR', 'USD', 'EUR', 'GBP']).withMessage('Unsupported currency.'),
    body('theme_preference').optional().isIn(['light', 'dark']).withMessage('Invalid theme preference.'),
    handleValidationErrors,
  ],
  authController.updateProfile
);

router.put(
  '/password',
  authenticate,
  [
    body('currentPassword').notEmpty().withMessage('Current password is required.'),
    body('newPassword').isLength({ min: 8 }).withMessage('New password must be at least 8 characters.'),
    handleValidationErrors,
  ],
  authController.changePassword
);

module.exports = router;
