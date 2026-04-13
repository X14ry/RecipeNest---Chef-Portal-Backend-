const express = require('express');
const chefController = require('../controllers/ChefController');  

const router = express.Router();

router.get('/', chefController.getAllChefs);
router.get('/:id', chefController.getChef);

module.exports = router;
