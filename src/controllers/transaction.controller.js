const transactionService = require('../services/transaction.service');
const { sendSuccess, sendError } = require('../utils/response');

const getTransactions = async (req, res) => {
  try {
    const result = await transactionService.getTransactions(req.query);
    sendSuccess(res, 200, 'Transactions retrieved', result);
  } catch (err) {
    sendError(res, err.statusCode || 500, err.message);
  }
};

const getTransaction = async (req, res) => {
  try {
    const transaction = await transactionService.getTransactionById(req.params.id);
    sendSuccess(res, 200, 'Transaction retrieved', { transaction });
  } catch (err) {
    sendError(res, err.statusCode || 500, err.message);
  }
};

const createTransaction = async (req, res) => {
  try {
    const transaction = await transactionService.createTransaction(req.body, req.user._id);
    sendSuccess(res, 201, 'Transaction created', { transaction });
  } catch (err) {
    sendError(res, err.statusCode || 500, err.message);
  }
};

const updateTransaction = async (req, res) => {
  try {
    const transaction = await transactionService.updateTransaction(req.params.id, req.body);
    sendSuccess(res, 200, 'Transaction updated', { transaction });
  } catch (err) {
    sendError(res, err.statusCode || 500, err.message);
  }
};

const deleteTransaction = async (req, res) => {
  try {
    await transactionService.softDeleteTransaction(req.params.id);
    sendSuccess(res, 200, 'Transaction deleted');
  } catch (err) {
    sendError(res, err.statusCode || 500, err.message);
  }
};

const restoreTransaction = async (req, res) => {
  try {
    const transaction = await transactionService.restoreTransaction(req.params.id);
    sendSuccess(res, 200, 'Transaction restored', { transaction });
  } catch (err) {
    sendError(res, err.statusCode || 500, err.message);
  }
};

module.exports = {
  getTransactions,
  getTransaction,
  createTransaction,
  updateTransaction,
  deleteTransaction,
  restoreTransaction,
};
