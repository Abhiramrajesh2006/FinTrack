const express = require('express');
const { body, param } = require('express-validator');
const budgetController = require('../controllers/budgetController');
const { authenticate } = require('../middleware/authMiddleware');
const { handleValidationErrors } = require('../middleware/validateMiddleware');

const EXPENSE_CATEGORIES = [
  'Food',
  'Transportation',
  'Education',
  'Shopping',
  'Entertainment',
  'Healthcare',
  'Housing',
  'Bills',
  'Other',
];

const budgetRules = [
  body('category').isIn(EXPENSE_CATEGORIES).withMessage('Invalid budget category.'),
  body('budget_limit').isFloat({ gt: 0 }).withMessage('Budget limit must be greater than 0.'),
  body('budget_month').isInt({ min: 1, max: 12 }).withMessage('Budget month must be between 1 and 12.'),
  body('budget_year').isInt({ min: 2000, max: 2100 }).withMessage('Valid budget year is required.'),
  handleValidationErrors,
];

const router = express.Router();
router.use(authenticate);

router.get('/', budgetController.getBudgets);
router.post('/', budgetRules, budgetController.createBudget);
router.put(
  '/:id',
  [param('id').isInt({ min: 1 }).withMessage('Invalid budget ID.'), ...budgetRules],
  budgetController.updateBudget
);
router.delete(
  '/:id',
  [param('id').isInt({ min: 1 }).withMessage('Invalid budget ID.'), handleValidationErrors],
  budgetController.deleteBudget
);

module.exports = router;
