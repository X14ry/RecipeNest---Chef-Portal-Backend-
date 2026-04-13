const mongoose = require('mongoose');
const Recipe   = require('./recipeModel');

const reviewSchema = new mongoose.Schema(
  {
    comment: {
      type:     String,
      required: [true, 'Review cannot be empty'],
      trim:     true,
      minlength: [10, 'Review must be at least 10 characters'],
    },
    rating: {
      type:     Number,
      min:      [1, 'Rating must be at least 1'],
      max:      [5, 'Rating cannot exceed 5'],
      required: [true, 'Review must have a rating'],
    },
    recipe: {
      type:     mongoose.Schema.ObjectId,
      ref:      'Recipe',
      required: true,
    },
    user: {
      type:     mongoose.Schema.ObjectId,
      ref:      'User',
      required: true,
    },
    likes: { type: Number, default: 0 },
  },
  {
    timestamps: true,
    toJSON:   { virtuals: true },
    toObject: { virtuals: true },
  }
);

// Prevent duplicate reviews
reviewSchema.index({ recipe: 1, user: 1 }, { unique: true });

// Populate user when finding reviews
reviewSchema.pre(/^find/, function (next) {
  this.populate({
    path:   'user',
    select: 'name avatar username',
  });
  next();
});

// Auto-calculate average rating on Recipe after save/delete
reviewSchema.statics.calcAverageRatings = async function (recipeId) {
  const stats = await this.aggregate([
    { $match: { recipe: recipeId } },
    { $group: {
      _id:        '$recipe',
      nRatings:   { $sum: 1 },
      avgRating:  { $avg: '$rating' },
    }},
  ]);

  if (stats.length > 0) {
    await Recipe.findByIdAndUpdate(recipeId, {
      rating: Math.round(stats[0].avgRating * 10) / 10,
    });
  } else {
    await Recipe.findByIdAndUpdate(recipeId, { rating: 0 });
  }
};

reviewSchema.post('save', function () {
  this.constructor.calcAverageRatings(this.recipe);
});

reviewSchema.post(/^findOneAnd/, async function (doc) {
  if (doc) await doc.constructor.calcAverageRatings(doc.recipe);
});

const Review = mongoose.model('Review', reviewSchema);
module.exports = Review;
