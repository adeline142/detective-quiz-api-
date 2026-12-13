// /auth/register and /auth/login are open to everyone.
// /auth/me needs a valid token, so it runs currentUser itself.
const { Router } = require('express');
const currentUser = require('../middlewares/current-user');
const requireUser = require('../middlewares/require-user');
const validate = require('../middlewares/validate');
const rules = require('../validators/auth.validator');
const authController = require('../controllers/auth.controller');

const router = Router();

router.post('/register', rules.registerRules, validate, authController.register);
router.post('/login', rules.loginRules, validate, authController.login);
router.get('/me', currentUser, requireUser(), authController.me);

module.exports = router;