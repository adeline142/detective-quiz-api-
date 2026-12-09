// Validation rules for the accounts module (Week 12).
// Note: there is NO rule for "role" in register. The controller reads only
// matchedData(req), so a "role" sent in the body never reaches the service.
const { body, param } = require('express-validator');

const registerRules = [
  body('school_id')
    .exists().withMessage('school_id is required.')
    .bail()
    .isString().withMessage('school_id must be text.')
    .bail()
    .trim()
    .matches(/^\d{4}-\d{4}$/).withMessage('school_id must look like 2023-0001.'),
  body('full_name')
    .exists().withMessage('full_name is required.')
    .bail()
    .isString().withMessage('full_name must be text.')
    .bail()
    .trim()
    .isLength({ min: 2, max: 100 }).withMessage('full_name must be 2 to 100 characters long.'),
  body('email')
    .exists().withMessage('email is required.')
    .bail()
    .isString().withMessage('email must be text.')
    .bail()
    .trim()
    .isEmail().withMessage('email must be a valid email address.')
    .isLength({ max: 255 }).withMessage('email must be at most 255 characters long.'),
  body('password')
    .exists().withMessage('password is required.')
    .bail()
    .isString().withMessage('password must be text.')
    .bail()
    .isLength({ min: 8, max: 72 }).withMessage('password must be 8 to 72 characters long.')
    .bail()
    .matches(/[A-Za-z]/).withMessage('password must contain a letter.')
    .bail()
    .matches(/\d/).withMessage('password must contain a number.'),
];

const loginRules = [
  body('school_id')
    .exists().withMessage('school_id is required.')
    .bail()
    .isString().withMessage('school_id must be text.'),
  body('password')
    .exists().withMessage('password is required.')
    .bail()
    .isString().withMessage('password must be text.'),
];

const roleRules = [
  body('role')
    .exists().withMessage('role is required.')
    .bail()
    .isString().withMessage('role must be text.')
    .bail()
    .isIn(['PLAYER', 'HOST', 'ADMIN']).withMessage('role must be PLAYER, HOST or ADMIN.'),
];

const userIdParam = [
  param('id')
    .isInt({ min: 1 }).withMessage('id must be a positive whole number.')
    .toInt(),
];

module.exports = { registerRules, loginRules, roleRules, userIdParam };