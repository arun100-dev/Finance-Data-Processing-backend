const userService = require('../services/user.service');
const { sendSuccess, sendError } = require('../utils/response');

const getUsers = async (req, res) => {
  try {
    const result = await userService.getAllUsers(req.query);
    sendSuccess(res, 200, 'Users retrieved', result);
  } catch (err) {
    sendError(res, err.statusCode || 500, err.message);
  }
};

const getUser = async (req, res) => {
  try {
    const user = await userService.getUserById(req.params.id);
    sendSuccess(res, 200, 'User retrieved', { user });
  } catch (err) {
    sendError(res, err.statusCode || 500, err.message);
  }
};

const updateUser = async (req, res) => {
  try {
    const user = await userService.updateUser(req.params.id, req.body, req.user);
    sendSuccess(res, 200, 'User updated', { user });
  } catch (err) {
    sendError(res, err.statusCode || 500, err.message);
  }
};

const deleteUser = async (req, res) => {
  try {
    await userService.deleteUser(req.params.id, req.user);
    sendSuccess(res, 200, 'User deleted');
  } catch (err) {
    sendError(res, err.statusCode || 500, err.message);
  }
};

module.exports = { getUsers, getUser, updateUser, deleteUser };
