const authService = require('../services/auth.service');
const { sendSuccess, sendError } = require('../utils/response');

const register = async (req, res) => {
  try {
    const result = await authService.register(req.body);
    sendSuccess(res, 201, 'Account created successfully', result);
  } catch (err) {
    sendError(res, err.statusCode || 500, err.message);
  }
};

const login = async (req, res) => {
  try {
    const result = await authService.login(req.body);
    sendSuccess(res, 200, 'Logged in successfully', result);
  } catch (err) {
    sendError(res, err.statusCode || 500, err.message);
  }
};

const me = (req, res) => {
  sendSuccess(res, 200, 'Current user', { user: req.user.toSafeObject() });
};

module.exports = { register, login, me };
