const { body, param } = require('express-validator');

const codeParam = [
  param('code')
    .matches(/^[1-9][0-9]{5}$/)
    .withMessage('the join code must be six digits.'),
];

const createRules = [
  body('max_players')
    .optional()
    .isInt({ min: 1, max: 100 })
    .withMessage('max_players must be a whole number from 1 to 100.')
    .toInt(),
  body('set_id')
    .optional()
    .isInt({ min: 1 })
    .withMessage('set_id must be a whole number.')
    .toInt(),
];


const statusRules = [
  ...codeParam,
  body('status')
    .optional()
    .isIn(['RUNNING', 'CLOSED'])
    .withMessage('status must be RUNNING or CLOSED.'),
  body('current_position')
    .optional()
    .isInt({ min: 1 })
    .withMessage('current_position must be a whole number from 1.')
    .toInt(),
  body().custom((value, { req }) => {
    const hasStatus = req.body.status !== undefined;
    const hasPosition = req.body.current_position !== undefined;
    if (hasStatus === hasPosition) {
      throw new Error('send either status or current_position, not both and not neither.');
    }
    return true;
  }),
];

const joinRules = [
  ...codeParam,
  body('nickname')
    .exists()
    .withMessage('nickname is required.')
    .bail()
    .isString()
    .withMessage('nickname must be text.')
    .bail()
    .trim()
    .isLength({ min: 2, max: 20 })
    .withMessage('nickname must be 2 to 20 characters long.'),
];

module.exports = { codeParam, createRules, statusRules, joinRules };