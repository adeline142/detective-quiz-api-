// Account management: ADMIN only. requireUser('ADMIN') answers 401 when
// there is no valid token and 403 when the caller is not an admin.
const { Router } = require('express');
const requireUser = require('../middlewares/require-user');
const validate = require('../middlewares/validate');
const rules = require('../validators/auth.validator');
const userController = require('../controllers/user.controller');

const router = Router();

router.use(requireUser('ADMIN'));

router.get('/', userController.list);
router.patch('/:id/role', rules.userIdParam, rules.roleRules, validate, userController.changeRole);

module.exports = router;