const User = require('../models/userModel');
const Recipe = require('../models/recipeModel');
const catchAsync = require('../utils/catchAsync');
const AppError = require('../utils/appError');

// Get all chefs (public)
exports.getAllChefs = catchAsync(async (req, res, next) => {
  const chefs = await User.find({ role: 'chef', status: 'active' })
    .select('name username avatar bio location followers verified')
    .sort('-createdAt');

  res.status(200).json({
    status: 'success',
    results: chefs.length,
    data: { chefs },
  });
});

// Get single chef + their recipes
exports.getChef = catchAsync(async (req, res, next) => {
  const chef = await User.findById(req.params.id)
    .select('name username avatar bio location followers verified createdAt');

  if (!chef || chef.role !== 'chef') {
    return next(new AppError('No chef found with that ID', 404));
  }

  const recipes = await Recipe.find({ chef: req.params.id })
    .sort('-createdAt');

  res.status(200).json({
    status: 'success',
    data: {
      chef,
      recipes,
    },
  });
});
