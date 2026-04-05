const { Transaction } = require('../models/Transaction');

const buildFilter = ({ type, category, startDate, endDate, search }) => {
  const filter = {};

  if (type) filter.type = type;
  if (category) filter.category = category;

  if (startDate || endDate) {
    filter.date = {};
    if (startDate) filter.date.$gte = new Date(startDate);
    if (endDate) filter.date.$lte = new Date(endDate);
  }

  if (search) {
    filter.notes = { $regex: search, $options: 'i' };
  }

  return filter;
};

const getTransactions = async (queryParams) => {
  const { page, limit, sortBy = 'date', order = 'desc', ...filterParams } = queryParams;
  const filter = buildFilter(filterParams);

  const safeLimit = Math.min(parseInt(limit) || 10, 100);
  const safePage = Math.max(parseInt(page) || 1, 1);
  const sortOrder = order === 'asc' ? 1 : -1;
  const allowedSortFields = ['date', 'amount', 'createdAt'];
  const safeSort = allowedSortFields.includes(sortBy) ? sortBy : 'date';

  const total = await Transaction.countDocuments(filter);

  const transactions = await Transaction.find(filter)
    .populate('createdBy', 'name email role')
    .sort({ [safeSort]: sortOrder })
    .skip((safePage - 1) * safeLimit)
    .limit(safeLimit);

  return {
    transactions,
    pagination: {
      total,
      page: safePage,
      limit: safeLimit,
      totalPages: Math.ceil(total / safeLimit),
    },
  };
};

const getTransactionById = async (id) => {
  const transaction = await Transaction.findById(id).populate('createdBy', 'name email role');
  if (!transaction) {
    const err = new Error('Transaction not found');
    err.statusCode = 404;
    throw err;
  }
  return transaction;
};

const createTransaction = async (data, userId) => {
  return Transaction.create({ ...data, createdBy: userId });
};

const updateTransaction = async (id, updates) => {
  const transaction = await Transaction.findByIdAndUpdate(id, updates, {
    new: true,
    runValidators: true,
  });
  if (!transaction) {
    const err = new Error('Transaction not found');
    err.statusCode = 404;
    throw err;
  }
  return transaction;
};

const softDeleteTransaction = async (id) => {
  const transaction = await Transaction.findByIdAndUpdate(
    id,
    { isDeleted: true, deletedAt: new Date() },
    { new: true }
  );
  if (!transaction) {
    const err = new Error('Transaction not found');
    err.statusCode = 404;
    throw err;
  }
};

const restoreTransaction = async (id) => {
  const transaction = await Transaction.findOneAndUpdate(
    { _id: id },
    { isDeleted: false, deletedAt: null },
    { new: true, setOptions: { includeDeleted: true } }
  ).setOptions({ includeDeleted: true });

  if (!transaction) {
    const err = new Error('Transaction not found');
    err.statusCode = 404;
    throw err;
  }
  return transaction;
};

module.exports = {
  getTransactions,
  getTransactionById,
  createTransaction,
  updateTransaction,
  softDeleteTransaction,
  restoreTransaction,
};
