const expenseModel = require('../models/expenseModel');

async function getExpenses(req, res, next) {
  try {
    const { category, from, to, search } = req.query;
    const items = await expenseModel.listByUser(req.user.id, { category, from, to, search });
    return res.status(200).json({ success: true, data: items });
  } catch (err) {
    return next(err);
  }
}

async function createExpense(req, res, next) {
  try {
    const created = await expenseModel.create(req.user.id, {
      category: req.body.category,
      amount: Number(req.body.amount),
      description: req.body.description?.trim() || '',
      transaction_date: req.body.transaction_date,
    });
    return res.status(201).json({ success: true, data: created });
  } catch (err) {
    return next(err);
  }
}

async function updateExpense(req, res, next) {
  try {
    const id = Number(req.params.id);
    const updated = await expenseModel.updateForUser(id, req.user.id, {
      category: req.body.category,
      amount: Number(req.body.amount),
      description: req.body.description?.trim() || '',
      transaction_date: req.body.transaction_date,
    });
    if (!updated) {
      return res.status(404).json({ success: false, message: 'Expense record not found.' });
    }
    return res.status(200).json({ success: true, data: updated });
  } catch (err) {
    return next(err);
  }
}

async function deleteExpense(req, res, next) {
  try {
    const id = Number(req.params.id);
    const deleted = await expenseModel.removeForUser(id, req.user.id);
    if (!deleted) {
      return res.status(404).json({ success: false, message: 'Expense record not found.' });
    }
    return res.status(200).json({ success: true, message: 'Expense deleted.' });
  } catch (err) {
    return next(err);
  }
}

module.exports = {
  getExpenses,
  createExpense,
  updateExpense,
  deleteExpense,
};
