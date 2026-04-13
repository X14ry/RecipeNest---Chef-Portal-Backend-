const Review     = require('../models/reviewModel');
const catchAsync = require('../utils/catchAsync');
const AppError   = require('../utils/appError');

// Get reviews for a recipe
exports.getReviewsForRecipe = catchAsync(async (req, res, next) => {
  const reviews = await Review.find({ recipe: req.params.recipeId })
    .sort('-createdAt');

  res.status(200).json({
    status:  'success',
    results: reviews.length,
    data:    { reviews },
  });
});

// Create review
exports.createReview = catchAsync(async (req, res, next) => {
  const { rating, comment } = req.body;

  // Check if user already reviewed
  const existing = await Review.findOne({
    recipe: req.params.recipeId,
    user:   req.user.id,
  });

  if (existing) {
    return next(new AppError('You have already reviewed this recipe', 400));
  }

  const review = await Review.create({
    rating,
    comment,
    recipe: req.params.recipeId,
    user:   req.user.id,
  });

  res.status(201).json({
    status: 'success',
    data:   { review },
  });
});

// Update review
exports.updateReview = catchAsync(async (req, res, next) => {
  const review = await Review.findOne({
    _id:  req.params.id,
    user: req.user.id,
  });

  if (!review) return next(new AppError('Review not found or not yours', 404));

  review.rating  = req.body.rating  || review.rating;
  review.comment = req.body.comment || review.comment;
  await review.save();

  res.status(200).json({
    status: 'success',
    data:   { review },
  });
});

// Delete review
exports.deleteReview = catchAsync(async (req, res, next) => {
  const review = await Review.findById(req.params.id);

  if (!review) return next(new AppError('Review not found', 404));

  const isOwner = review.user._id.toString() === req.user.id;
  const isAdmin = req.user.role === 'admin';

  if (!isOwner && !isAdmin) {
    return next(new AppError('You cannot delete this review', 403));
  }

  await Review.findByIdAndDelete(req.params.id);
  res.status(204).json({ status: 'success', data: null });
});

// Get all reviews (Admin)
exports.getAllReviews = catchAsync(async (req, res, next) => {
  const reviews = await Review.find()
    .populate('recipe', 'title')
    .sort('-createdAt');

  res.status(200).json({
    status:  'success',
    results: reviews.length,
    data:    { reviews },
  });
});
