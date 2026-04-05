const { Transaction } = require('../models/Transaction');

const getSummary = async ({ startDate, endDate } = {}) => {
  const matchStage = {};
  if (startDate || endDate) {
    matchStage.date = {};
    if (startDate) matchStage.date.$gte = new Date(startDate);
    if (endDate) matchStage.date.$lte = new Date(endDate);
  }

  const [totals, categoryBreakdown, recentActivity] = await Promise.all([
    Transaction.aggregate([
      { $match: matchStage },
      {
        $group: {
          _id: '$type',
          total: { $sum: '$amount' },
          count: { $sum: 1 },
        },
      },
    ]),

    Transaction.aggregate([
      { $match: matchStage },
      {
        $group: {
          _id: { type: '$type', category: '$category' },
          total: { $sum: '$amount' },
          count: { $sum: 1 },
        },
      },
      { $sort: { total: -1 } },
    ]),

    Transaction.find(matchStage)
      .sort({ createdAt: -1 })
      .limit(5)
      .populate('createdBy', 'name'),
  ]);

  const income = totals.find((t) => t._id === 'income')?.total || 0;
  const expenses = totals.find((t) => t._id === 'expense')?.total || 0;

  const byCategory = categoryBreakdown.reduce((acc, item) => {
    const { type, category } = item._id;
    if (!acc[type]) acc[type] = {};
    acc[type][category] = { total: item.total, count: item.count };
    return acc;
  }, {});

  return {
    totalIncome: income,
    totalExpenses: expenses,
    netBalance: income - expenses,
    transactionCounts: {
      income: totals.find((t) => t._id === 'income')?.count || 0,
      expense: totals.find((t) => t._id === 'expense')?.count || 0,
    },
    categoryBreakdown: byCategory,
    recentActivity,
  };
};

const getMonthlyTrends = async ({ year, months = 6 } = {}) => {
  const targetYear = parseInt(year) || new Date().getFullYear();
  const startDate = new Date(targetYear, 0, 1);
  const endDate = new Date(targetYear, 11, 31);

  const trends = await Transaction.aggregate([
    { $match: { date: { $gte: startDate, $lte: endDate } } },
    {
      $group: {
        _id: {
          year: { $year: '$date' },
          month: { $month: '$date' },
          type: '$type',
        },
        total: { $sum: '$amount' },
        count: { $sum: 1 },
      },
    },
    { $sort: { '_id.year': 1, '_id.month': 1 } },
  ]);

  const monthNames = ['Jan','Feb','Mar','Apr','May','Jun','Jul','Aug','Sep','Oct','Nov','Dec'];

  const formatted = Array.from({ length: 12 }, (_, i) => {
    const month = i + 1;
    const income = trends.find((t) => t._id.month === month && t._id.type === 'income');
    const expense = trends.find((t) => t._id.month === month && t._id.type === 'expense');
    return {
      month: monthNames[i],
      monthNumber: month,
      year: targetYear,
      income: income?.total || 0,
      expense: expense?.total || 0,
      net: (income?.total || 0) - (expense?.total || 0),
    };
  });

  return { year: targetYear, trends: formatted };
};

const getWeeklyTrends = async () => {
  const sevenDaysAgo = new Date();
  sevenDaysAgo.setDate(sevenDaysAgo.getDate() - 6);
  sevenDaysAgo.setHours(0, 0, 0, 0);

  const trends = await Transaction.aggregate([
    { $match: { date: { $gte: sevenDaysAgo } } },
    {
      $group: {
        _id: {
          date: { $dateToString: { format: '%Y-%m-%d', date: '$date' } },
          type: '$type',
        },
        total: { $sum: '$amount' },
        count: { $sum: 1 },
      },
    },
    { $sort: { '_id.date': 1 } },
  ]);

  return trends;
};

module.exports = { getSummary, getMonthlyTrends, getWeeklyTrends };
