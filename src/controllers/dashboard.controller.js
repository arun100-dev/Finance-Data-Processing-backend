const dashboardService = require('../services/dashboard.service');
const { sendSuccess, sendError } = require('../utils/response');

const getSummary = async (req, res) => {
  try {
    const data = await dashboardService.getSummary(req.query);
    sendSuccess(res, 200, 'Dashboard summary retrieved', data);
  } catch (err) {
    sendError(res, err.statusCode || 500, err.message);
  }
};

const getMonthlyTrends = async (req, res) => {
  try {
    const data = await dashboardService.getMonthlyTrends(req.query);
    sendSuccess(res, 200, 'Monthly trends retrieved', data);
  } catch (err) {
    sendError(res, err.statusCode || 500, err.message);
  }
};

const getWeeklyTrends = async (req, res) => {
  try {
    const data = await dashboardService.getWeeklyTrends();
    sendSuccess(res, 200, 'Weekly trends retrieved', { trends: data });
  } catch (err) {
    sendError(res, err.statusCode || 500, err.message);
  }
};

module.exports = { getSummary, getMonthlyTrends, getWeeklyTrends };
