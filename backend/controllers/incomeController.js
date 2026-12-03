const incomeModel = require('../models/incomeModel');

async function getIncome(req, res, next) {
  try {
    const { source, from, to, search } = req.query;
    const items = await incomeModel.listByUser(req.user.id, { source, from, to, search });
    return res.status(200).json({ success: true, data: items });
  } catch (err) {
    return next(err);
  }
}

async function createIncome(req, res, next) {
  try {
    const created = await incomeModel.create(req.user.id, {
      source: req.body.source,
      amount: Number(req.body.amount),
      description: req.body.description?.trim() || '',
      transaction_date: req.body.transaction_date,
    });
    return res.status(201).json({ success: true, data: created });
  } catch (err) {
    return next(err);
  }
}

async function updateIncome(req, res, next) {
  try {
    const id = Number(req.params.id);
    const updated = await incomeModel.updateForUser(id, req.user.id, {
      source: req.body.source,
      amount: Number(req.body.amount),
      description: req.body.description?.trim() || '',
      transaction_date: req.body.transaction_date,
    });
    if (!updated) {
      return res.status(404).json({ success: false, message: 'Income record not found.' });
    }
    return res.status(200).json({ success: true, data: updated });
  } catch (err) {
    return next(err);
  }
}

async function deleteIncome(req, res, next) {
  try {
    const id = Number(req.params.id);
    const deleted = await incomeModel.removeForUser(id, req.user.id);
    if (!deleted) {
      return res.status(404).json({ success: false, message: 'Income record not found.' });
    }
    return res.status(200).json({ success: true, message: 'Income deleted.' });
  } catch (err) {
    return next(err);
  }
}

module.exports = {
  getIncome,
  createIncome,
  updateIncome,
  deleteIncome,
};
