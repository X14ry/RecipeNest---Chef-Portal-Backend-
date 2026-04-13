const express          = require('express');
const recipeController = require('../controllers/recipeController');
const { protect }      = require('../middleware/authMiddleware');
const router           = express.Router();

// Public routes
router.get('/',    recipeController.getAllRecipes);
router.get('/:id', recipeController.getRecipe);

// Protected routes
router.use(protect);

router.get('/my/recipes', recipeController.getMyRecipes);
router.post('/',          recipeController.createRecipe);
router.patch('/:id',      recipeController.updateRecipe);
router.delete('/:id',     recipeController.deleteRecipe);

module.exports = router;
