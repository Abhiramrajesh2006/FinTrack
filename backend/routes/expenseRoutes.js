const express = require('express');
const { body, param } = require('express-validator');
const expenseController = require('../controllers/expenseController');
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

const expenseRules = [
  body('category').isIn(EXPENSE_CATEGORIES).withMessage('Invalid expense category selected.'),
  body('amount').isFloat({ gt: 0 }).withMessage('Amount must be greater than 0.'),
  body('transaction_date').isISO8601().withMessage('Valid transaction date (YYYY-MM-DD) is required.'),
  body('description').optional().isLength({ max: 255 }).withMessage('Description cannot exceed 255 characters.'),
  handleValidationErrors,
];

const router = express.Router();
router.use(authenticate);

router.get('/', expenseController.getExpenses);
router.post('/', expenseRules, expenseController.createExpense);
router.put(
  '/:id',
  [param('id').isInt({ min: 1 }).withMessage('Invalid expense ID.'), ...expenseRules],
  expenseController.updateExpense
);
router.delete(
  '/:id',
  [param('id').isInt({ min: 1 }).withMessage('Invalid expense ID.'), handleValidationErrors],
  expenseController.deleteExpense
);

module.exports = router;
