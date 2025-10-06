const { Router } = require('express');
const { validate } = require('express-validation');
const controller = require('../controllers/auth');
const validation = require('../helpers/validators/authValidation');
const authMiddleware = require('../middlewares/auth');
const router = new Router();

router.get('/login', controller.getLogin);
router.get('/register', controller.getRegister);
router.get('/refresh', controller.refresh);
router.get('/account', controller.getAccount);
router.get('/username', authMiddleware, controller.getUsername);
router.get('/user', authMiddleware, controller.getUser);
router.get('/forgotPassword', controller.getForgotPassword);
router.get('/status', authMiddleware, controller.getAuthStatus);

router.post('/login', validate(validation.login), controller.login);
router.post('/register', validate(validation.register), controller.registration);
router.post('/logout', controller.logout);
router.post('/reset-password', validate(validation.sendReset), controller.sendResetPassword);
router.post('/change-password', authMiddleware, validate(validation.changePassword), controller.changePassword);
router.post('/login/guest', controller.guestLogin);

module.exports = router;