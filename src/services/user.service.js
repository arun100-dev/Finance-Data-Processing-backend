const { User } = require('../models/User');

const getAllUsers = async ({ page, limit, role, status }) => {
  const filter = {};
  if (role) filter.role = role;
  if (status) filter.status = status;

  const total = await User.countDocuments(filter);
  const safeLimit = Math.min(parseInt(limit) || 10, 100);
  const safePage = Math.max(parseInt(page) || 1, 1);

  const users = await User.find(filter)
    .skip((safePage - 1) * safeLimit)
    .limit(safeLimit)
    .sort({ createdAt: -1 });

  return {
    users,
    pagination: {
      total,
      page: safePage,
      limit: safeLimit,
      totalPages: Math.ceil(total / safeLimit),
    },
  };
};

const getUserById = async (id) => {
  const user = await User.findById(id);
  if (!user) {
    const err = new Error('User not found');
    err.statusCode = 404;
    throw err;
  }
  return user;
};

const updateUser = async (id, updates, requestingUser) => {
  if (requestingUser._id.toString() === id && updates.role) {
    const err = new Error('You cannot change your own role');
    err.statusCode = 403;
    throw err;
  }

  const user = await User.findByIdAndUpdate(id, updates, { new: true, runValidators: true });
  if (!user) {
    const err = new Error('User not found');
    err.statusCode = 404;
    throw err;
  }
  return user;
};

const deleteUser = async (id, requestingUser) => {
  if (requestingUser._id.toString() === id) {
    const err = new Error('You cannot delete your own account');
    err.statusCode = 403;
    throw err;
  }

  const user = await User.findByIdAndDelete(id);
  if (!user) {
    const err = new Error('User not found');
    err.statusCode = 404;
    throw err;
  }
};

module.exports = { getAllUsers, getUserById, updateUser, deleteUser };
