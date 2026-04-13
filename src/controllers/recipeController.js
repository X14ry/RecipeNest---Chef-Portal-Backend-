const Recipe     = require('../models/recipeModel');
const catchAsync = require('../utils/catchAsync');
const AppError   = require('../utils/appError');

// Get all recipes with filtering & sorting
exports.getAllRecipes = catchAsync(async (req, res, next) => {
  // Build query
  let query = {};

  if (req.query.category) query.category = req.query.category;
  if (req.query.difficulty) query.difficulty = req.query.difficulty;
  if (req.query.chef) query.chef = req.query.chef;

  // Search by title
  if (req.query.search) {
    query.title = { $regex: req.query.search, $options: 'i' };
  }

  // Sort
  let sortBy = '-createdAt';
  if (req.query.sort === 'rating')  sortBy = '-rating';
  if (req.query.sort === 'popular') sortBy = '-views';
  if (req.query.sort === 'oldest')  sortBy = 'createdAt';
  if (req.query.sort === 'name')    sortBy = 'title';

  // Pagination
  const page  = parseInt(req.query.page)  || 1;
  const limit = parseInt(req.query.limit) || 50;
  const skip  = (page - 1) * limit;

  const recipes = await Recipe.find(query)
    .sort(sortBy)
    .skip(skip)
    .limit(limit);

  const total = await Recipe.countDocuments(query);

  res.status(200).json({
    status: 'success',
    results: recipes.length,
    total,
    page,
    totalPages: Math.ceil(total / limit),
    data: { recipes },
  });
});

// Get single recipe
exports.getRecipe = catchAsync(async (req, res, next) => {
  const recipe = await Recipe.findByIdAndUpdate(
    req.params.id,
    { $inc: { views: 1 } },
    { new: true }
  );

  if (!recipe) return next(new AppError('No recipe found with that ID', 404));

  res.status(200).json({
    status: 'success',
    data: { recipe },
  });
});

// Create recipe
exports.createRecipe = catchAsync(async (req, res, next) => {
  const recipe = await Recipe.create({
    ...req.body,
    chef: req.user.id,
  });

  res.status(201).json({
    status: 'success',
    data: { recipe },
  });
});

// Update recipe
exports.updateRecipe = catchAsync(async (req, res, next) => {
  const recipe = await Recipe.findOne({
    _id:  req.params.id,
    chef: req.user.id,
  });

  if (!recipe) return next(new AppError('Recipe not found or you are not the owner', 404));

  const updated = await Recipe.findByIdAndUpdate(req.params.id, req.body, {
    new:           true,
    runValidators: true,
  });

  res.status(200).json({
    status: 'success',
    data: { recipe: updated },
  });
});

// Delete recipe
exports.deleteRecipe = catchAsync(async (req, res, next) => {
  const recipe = await Recipe.findOne({
    _id:  req.params.id,
    chef: req.user.id,
  });

  if (!recipe) return next(new AppError('Recipe not found or you are not the owner', 404));

  await Recipe.findByIdAndDelete(req.params.id);

  res.status(204).json({ status: 'success', data: null });
});

// Get my recipes
exports.getMyRecipes = catchAsync(async (req, res, next) => {
  const recipes = await Recipe.find({ chef: req.user.id }).sort('-createdAt');

  res.status(200).json({
    status: 'success',
    results: recipes.length,
    data: { recipes },
  });
});
