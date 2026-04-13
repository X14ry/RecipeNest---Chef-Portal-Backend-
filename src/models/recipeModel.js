const mongoose = require('mongoose');

const recipeSchema = new mongoose.Schema(
  {
    title: {
      type:     String,
      required: [true, 'Recipe must have a title'],
      trim:     true,
      maxlength: [100, 'Title cannot exceed 100 characters'],
    },
    description: { type: String, default: '' },
    category: {
      type:     String,
      required: [true, 'Recipe must have a category'],
      enum: [
        'Italian','French','Japanese','Mexican','Indian',
        'Chinese','American','British','Seafood','Desserts','Vegetarian'
      ],
    },
    time:       { type: String, default: '30 min' },
    servings:   { type: String, default: '4 people' },
    difficulty: {
      type:    String,
      enum:    ['Easy', 'Medium', 'Hard'],
      default: 'Medium',
    },
    image: {
      type:    String,
      default: 'https://images.unsplash.com/photo-1495521821758-ee18ece6d918?w=800',
    },
    ingredients:  [{ type: String }],
    instructions: {
      type:     String,
      required: [true, 'Recipe must have instructions'],
    },
    chef: {
      type:     mongoose.Schema.ObjectId,
      ref:      'User',
      required: true,
    },
    rating:  { type: Number, default: 0, min: 0, max: 5 },
    views:   { type: Number, default: 0 },
    likes:   { type: Number, default: 0 },
    status: {
      type:    String,
      enum:    ['published', 'draft'],
      default: 'published',
    },
  },
  {
    timestamps: true,
    toJSON:   { virtuals: true },
    toObject: { virtuals: true },
  }
);

// Populate chef info automatically
recipeSchema.pre(/^find/, function (next) {
  this.populate({
    path:   'chef',
    select: 'name avatar username location',
  });
  next();
});

const Recipe = mongoose.model('Recipe', recipeSchema);
module.exports = Recipe;
