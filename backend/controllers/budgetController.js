const budgetModel = require('../models/budgetModel');
const budgetService = require('../services/budgetService');

async function getBudgets(req, res, next) {
  try {
    const month = req.query.month ? Number(req.query.month) : undefined;
    const year = req.query.year ? Number(req.query.year) : undefined;
    const items = await budgetService.getBudgetsWithProgress(req.user.id, { month, year });
    return res.status(200).json({ success: true, data: items });
  } catch (err) {
    return next(err);
  }
}

async function createBudget(req, res, next) {
  try {
    const { category, budget_limit, budget_month, budget_year } = req.body;
    const dup = await budgetModel.findDuplicate(
      req.user.id,
      category,
      budget_month,
      budget_year
    );
    if (dup) {
      return res.status(409).json({
        success: false,
        message: `A budget for ${category} already exists for ${budget_month}/${budget_year}.`,
      });
    }

    const created = await budgetModel.create(req.user.id, {
      category,
      budget_limit: Number(budget_limit),
      budget_month: Number(budget_month),
      budget_year: Number(budget_year),
    });
    const enriched = await budgetService.getBudgetsWithProgress(req.user.id, {
      month: created.budget_month,
      year: created.budget_year,
    });
    const match = enriched.find((b) => b.id === created.id) || created;
    return res.status(201).json({ success: true, data: match });
  } catch (err) {
    return next(err);
  }
}

async function updateBudget(req, res, next) {
  try {
    const id = Number(req.params.id);
    const { category, budget_limit, budget_month, budget_year } = req.body;
    const dup = await budgetModel.findDuplicate(
      req.user.id,
      category,
      budget_month,
      budget_year,
      id
    );
    if (dup) {
      return res.status(409).json({
        success: false,
        message: `Another budget for ${category} already exists for ${budget_month}/${budget_year}.`,
      });
    }

    const updated = await budgetModel.updateForUser(id, req.user.id, {
      category,
      budget_limit: Number(budget_limit),
      budget_month: Number(budget_month),
      budget_year: Number(budget_year),
    });
    if (!updated) {
      return res.status(404).json({ success: false, message: 'Budget not found.' });
    }

    const enriched = await budgetService.getBudgetsWithProgress(req.user.id, {
      month: updated.budget_month,
      year: updated.budget_year,
    });
    const match = enriched.find((b) => b.id === updated.id) || updated;
    return res.status(200).json({ success: true, data: match });
  } catch (err) {
    return next(err);
  }
}

async function deleteBudget(req, res, next) {
  try {
    const id = Number(req.params.id);
    const deleted = await budgetModel.removeForUser(id, req.user.id);
    if (!deleted) {
      return res.status(404).json({ success: false, message: 'Budget not found.' });
    }
    return res.status(200).json({ success: true, message: 'Budget deleted.' });
  } catch (err) {
    return next(err);
  }
}

module.exports = {
  getBudgets,
  createBudget,
  updateBudget,
  deleteBudget,
};
