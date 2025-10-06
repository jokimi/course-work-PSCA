const express = require('express');
const { validate } = require('express-validation');

const router = express.Router();
const controller = require('../controllers/userRecipes');
const authMiddleware = require('../middlewares/auth');
const validation = require('../helpers/validators/recipesValidation');

function preprocessFormData(req, res, next) {
    if (req.body.ingredients && typeof req.body.ingredients === 'string') {
        try {
            req.body.ingredients = JSON.parse(req.body.ingredients);
        } catch (e) {
            return res.status(400).json({ error: 'Invalid ingredients JSON format' });
        }
    }

    // Преобразование чисел из строк
    ['categoryid', 'mealid', 'timetocook'].forEach(key => {
        if (req.body[key]) {
            req.body[key] = Number(req.body[key]);
        }
    });

    next();
}

router.get('/', controller.renderUserRecipes);
router.get('/add', authMiddleware, controller.renderAddRecipe);

router.post('/', authMiddleware, controller.findAllForUser);
router.post('/add', authMiddleware, preprocessFormData, validate(validation.create), controller.create);

router.put('/update', authMiddleware, validate(validation.update), controller.update);

router.delete('/delete/:recipeid', authMiddleware, validate(validation.remove), controller.delete);

module.exports = router;