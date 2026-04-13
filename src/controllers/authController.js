const jwt      = require('jsonwebtoken');
const User     = require('../models/userModel');
const catchAsync = require('../utils/catchAsync');
const AppError   = require('../utils/appError');

const signToken = (id) =>
  jwt.sign({ id }, process.env.JWT_SECRET, {
    expiresIn: process.env.JWT_EXPIRES_IN || '7d',
  });

const createSendToken = (user, statusCode, res) => {
  const token = signToken(user._id);

  const userObj = {
    id:       user._id,
    name:     user.name,
    email:    user.email,
    username: user.username,
    role:     user.role,
    avatar:   user.avatar,
    bio:      user.bio,
    location: user.location,
    status:   user.status,
    favorites: user.favorites || [],
  };

  res.status(statusCode).json({
    status: 'success',
    token,
    data: { user: userObj },
  });
};

// Register
exports.register = catchAsync(async (req, res, next) => {
  const { name, email, password, username, role, bio, location } = req.body;

  if (!name || !email || !password || !username) {
    return next(new AppError('Please provide name, email, username and password', 400));
  }

  const newUser = await User.create({
    name, email, password, username, bio, location,
    role: role === 'admin' ? 'chef' : role || 'chef', // Prevent self-assigning admin
  });

  createSendToken(newUser, 201, res);
});

// Login
exports.login = catchAsync(async (req, res, next) => {
  const { email, password } = req.body;

  if (!email || !password) {
    return next(new AppError('Please provide email and password', 400));
  }

  const user = await User.findOne({ email }).select('+password');

  if (!user || !(await user.correctPassword(password, user.password))) {
    return next(new AppError('Incorrect email or password', 401));
  }

  if (user.status === 'suspended') {
    return next(new AppError('Your account has been suspended. Contact support.', 403));
  }

  createSendToken(user, 200, res);
});
