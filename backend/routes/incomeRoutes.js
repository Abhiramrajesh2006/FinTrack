const express = require('express');
const { body, param } = require('express-validator');
const incomeController = require('../controllers/incomeController');
const { authenticate } = require('../middleware/authMiddleware');
const { handleValidationErrors } = require('../middleware/validateMiddleware');

const INCOME_SOURCES = ['Salary', 'Freelancing', 'Scholarship', 'Business', 'Allowance', 'Other'];

const incomeRules = [
  body('source').isIn(INCOME_SOURCES).withMessage('Invalid income source selected.'),
  body('amount').isFloat({ gt: 0 }).withMessage('Amount must be greater than 0.'),
  body('transaction_date').isISO8601().withMessage('Valid transaction date (YYYY-MM-DD) is required.'),
  body('description').optional().isLength({ max: 255 }).withMessage('Description cannot exceed 255 characters.'),
  handleValidationErrors,
];

const router = express.Router();
router.use(authenticate);

router.get('/', incomeController.getIncome);
router.post('/', incomeRules, incomeController.createIncome);
router.put(
  '/:id',
  [param('id').isInt({ min: 1 }).withMessage('Invalid income ID.'), ...incomeRules],
  incomeController.updateIncome
);
router.delete(
  '/:id',
  [param('id').isInt({ min: 1 }).withMessage('Invalid income ID.'), handleValidationErrors],
  incomeController.deleteIncome
);

module.exports = router;
