const express          = require('express');
const userController   = require('../controllers/userController');
const reviewController = require('../controllers/reviewController');
const Recipe           = require('../models/recipeModel');
const User             = require('../models/userModel');
const Review           = require('../models/reviewModel');
const catchAsync       = require('../utils/catchAsync');
const { protect, restrictTo } = require('../middleware/authMiddleware');
const router           = express.Router();

// All admin routes are protected
router.use(protect, restrictTo('admin'));

// Dashboard Stats
router.get('/stats', catchAsync(async (req, res) => {
  const [totalUsers, totalRecipes, totalReviews, totalChefs] = await Promise.all([
    User.countDocuments(),
    Recipe.countDocuments(),
    Review.countDocuments(),
    User.countDocuments({ role: 'chef' }),
  ]);

  const recentRecipes = await Recipe.find()
    .sort('-createdAt')
    .limit(5)
    .select('title category createdAt chef');

  const recentUsers = await User.find()
    .sort('-createdAt')
    .limit(5)
    .select('name email role createdAt avatar');

  const categoryStats = await Recipe.aggregate([
    { $group: { _id: '$category', count: { $sum: 1 } } },
    { $sort: { count: -1 } },
  ]);

  res.status(200).json({
    status: 'success',
    data: {
      totalUsers,
      totalRecipes,
      totalReviews,
      totalChefs,
      recentRecipes,
      recentUsers,
      categoryStats,
    },
  });
}));

// User Management
router.get('/users',              userController.getAllUsers);
router.patch('/users/:id/status', userController.updateUserStatus);
router.delete('/users/:id',       userController.deleteUser);

// Recipe Management
router.get('/recipes', catchAsync(async (req, res) => {
  const recipes = await Recipe.find()
    .populate('chef', 'name email avatar')
    .sort('-createdAt');
  res.status(200).json({
    status: 'success',
    results: recipes.length,
    data: { recipes },
  });
}));

router.delete('/recipes/:id', catchAsync(async (req, res) => {
  await Recipe.findByIdAndDelete(req.params.id);
  res.status(204).json({ status: 'success', data: null });
}));

// Review Management
router.get('/reviews',     reviewController.getAllReviews);
router.delete('/reviews/:id', reviewController.deleteReview);

module.exports = router;
