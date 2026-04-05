const jwt = require('jsonwebtoken');
const { User } = require('../models/User');
const { sendError } = require('../utils/response');

const authenticate = async (req, res, next) => {
  const header = req.headers.authorization;
  if (!header || !header.startsWith('Bearer ')) {
    return sendError(res, 401, 'Authentication required');
  }

  const token = header.split(' ')[1];

  try {
    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    const user = await User.findById(decoded.id).select('+status');

    if (!user) return sendError(res, 401, 'User no longer exists');
    if (user.status === 'inactive') return sendError(res, 403, 'Account is inactive');

    req.user = user;
    next();
  } catch {
    return sendError(res, 401, 'Invalid or expired token');
  }
};

const authorize = (...roles) => {
  return (req, res, next) => {
    if (!roles.includes(req.user.role)) {
      return sendError(res, 403, `Access denied. Required role: ${roles.join(' or ')}`);
    }
    next();
  };
};

module.exports = { authenticate, authorize };
