const sendSuccess = (res, statusCode = 200, message, data = {}) => {
  return res.status(statusCode).json({
    success: true,
    message,
    data,
  });
};

const sendError = (res, statusCode = 500, message, errors = null) => {
  const payload = { success: false, message };
  if (errors) payload.errors = errors;
  return res.status(statusCode).json(payload);
};

const paginate = (query, page, limit) => {
  const safeLimit = Math.min(parseInt(limit) || 10, 100);
  const safePage = Math.max(parseInt(page) || 1, 1);
  const skip = (safePage - 1) * safeLimit;
  return { query: query.skip(skip).limit(safeLimit), page: safePage, limit: safeLimit, skip };
};

module.exports = { sendSuccess, sendError, paginate };
