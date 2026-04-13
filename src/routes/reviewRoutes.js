const express           = require('express');
const reviewController  = require('../controllers/reviewController');
const { protect }       = require('../middleware/authMiddleware');
const router            = express.Router();

// Public
router.get('/recipe/:recipeId', reviewController.getReviewsForRecipe);

// Protected
router.use(protect);

router.post('/recipe/:recipeId', reviewController.createReview);
router.patch('/:id',             reviewController.updateReview);
router.delete('/:id',            reviewController.deleteReview);

module.exports = router;
