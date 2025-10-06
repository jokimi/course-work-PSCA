const express = require('express');
const { validate } = require('express-validation');

const router = express.Router();
const controller = require('../controllers/recipes');
const authMiddleware = require('../middlewares/auth');
const validation = require('../helpers/validators/recipesValidation');

router.get('/', controller.getAllRecipesWithFilter);
router.get('/getJSON/:recipeid', validate(validation.get),  controller.getRecipe);
router.get('/get/:recipeid', validate(validation.get), controller.renderRecipeDetails);

module.exports = router;