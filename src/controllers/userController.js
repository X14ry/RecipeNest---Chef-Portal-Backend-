const User       = require('../models/userModel');
const catchAsync = require('../utils/catchAsync');
const AppError   = require('../utils/appError');

// Get my profile
exports.getMe = catchAsync(async (req, res, next) => {
  const user = await User.findById(req.user.id);
  res.status(200).json({ status: 'success', data: { user } });
});

// Update my profile
exports.updateMe = catchAsync(async (req, res, next) => {
  if (req.body.password) {
    return next(new AppError('This route is not for password updates', 400));
  }

  // Only allow safe fields
  const allowed = ['name', 'email', 'bio', 'location', 'avatar', 'username', 'website'];
  const filtered = {};
  allowed.forEach(field => {
    if (req.body[field] !== undefined) filtered[field] = req.body[field];
  });

  const updatedUser = await User.findByIdAndUpdate(req.user.id, filtered, {
    new:           true,
    runValidators: true,
  });

  res.status(200).json({ status: 'success', data: { user: updatedUser } });
});

// Get all users (Admin)
exports.getAllUsers = catchAsync(async (req, res, next) => {
  const users = await User.find().sort('-createdAt');
  res.status(200).json({
    status:  'success',
    results: users.length,
    data:    { users },
  });
});

// Update user status (Admin)
exports.updateUserStatus = catchAsync(async (req, res, next) => {
  const user = await User.findByIdAndUpdate(
    req.params.id,
    { status: req.body.status },
    { new: true }
  );
  if (!user) return next(new AppError('User not found', 404));
  res.status(200).json({ status: 'success', data: { user } });
});

// Delete user (Admin)
exports.deleteUser = catchAsync(async (req, res, next) => {
  const user = await User.findByIdAndDelete(req.params.id);
  if (!user) return next(new AppError('User not found', 404));
  res.status(204).json({ status: 'success', data: null });
});
