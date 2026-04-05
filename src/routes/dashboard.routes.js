const router = require('express').Router();
const dashboardController = require('../controllers/dashboard.controller');
const { authenticate, authorize } = require('../middleware/auth');

router.use(authenticate);

/**
 * @swagger
 * /dashboard/summary:
 *   get:
 *     summary: Get overall financial summary (analyst, admin)
 *     tags: [Dashboard]
 *     parameters:
 *       - in: query
 *         name: startDate
 *         schema:
 *           type: string
 *           format: date
 *       - in: query
 *         name: endDate
 *         schema:
 *           type: string
 *           format: date
 *     responses:
 *       200:
 *         description: Summary with income, expenses, net balance, category breakdown and recent activity
 */
router.get('/summary', authorize('analyst', 'admin'), dashboardController.getSummary);

/**
 * @swagger
 * /dashboard/trends/monthly:
 *   get:
 *     summary: Get monthly income and expense trends (analyst, admin)
 *     tags: [Dashboard]
 *     parameters:
 *       - in: query
 *         name: year
 *         schema:
 *           type: integer
 *     responses:
 *       200:
 *         description: Monthly trend data grouped by month
 */
router.get('/trends/monthly', authorize('analyst', 'admin'), dashboardController.getMonthlyTrends);

/**
 * @swagger
 * /dashboard/trends/weekly:
 *   get:
 *     summary: Get last 7 days activity (analyst, admin)
 *     tags: [Dashboard]
 *     responses:
 *       200:
 *         description: Daily breakdown for the past week
 */
router.get('/trends/weekly', authorize('analyst', 'admin'), dashboardController.getWeeklyTrends);

module.exports = router;
