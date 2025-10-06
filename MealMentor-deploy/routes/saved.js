const express = require('express');
const { validate } = require('express-validation');

const router = express.Router();
const controller = require('../controllers/saved');
const authMiddleware = require('../middlewares/auth');
const validation = require('../helpers/validators/savedValidation');

router.get('/', controller.renderSaved);

router.post('/', authMiddleware, controller.findAllForUser);
router.post('/add/:recipeid', authMiddleware, validate(validation.create), controller.create);

router.delete('/delete/:recipeid', authMiddleware, validate(validation.remove), controller.delete);

module.exports = router;