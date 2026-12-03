const analyticsService = require('../services/analyticsService');

async function getSummary(req, res, next) {
  try {
    const month = req.query.month ? Number(req.query.month) : undefined;
    const year = req.query.year ? Number(req.query.year) : undefined;
    const data = await analyticsService.getSummary(req.user.id, { month, year });
    return res.status(200).json({ success: true, data });
  } catch (err) {
    return next(err);
  }
}

async function getMonthly(req, res, next) {
  try {
    const year = Number(req.query.year) || new Date().getFullYear();
    const data = await analyticsService.getMonthlySeries(req.user.id, year);
    return res.status(200).json({ success: true, data });
  } catch (err) {
    return next(err);
  }
}

async function getCategories(req, res, next) {
  try {
    const month = req.query.month ? Number(req.query.month) : undefined;
    const year = req.query.year ? Number(req.query.year) : undefined;
    const data = await analyticsService.getCategoryBreakdown(req.user.id, { month, year });
    return res.status(200).json({ success: true, data });
  } catch (err) {
    return next(err);
  }
}

async function getMonthlyReport(req, res, next) {
  try {
    const month = Number(req.query.month) || new Date().getMonth() + 1;
    const year = Number(req.query.year) || new Date().getFullYear();
    const data = await analyticsService.getMonthlyReport(req.user.id, month, year);
    return res.status(200).json({ success: true, data });
  } catch (err) {
    return next(err);
  }
}

module.exports = {
  getSummary,
  getMonthly,
  getCategories,
  getMonthlyReport,
};
