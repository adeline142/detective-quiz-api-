const { body, param, query } = require('express-validator');
const { pageRules, sortRules } = require('./list.validator');

const idParam = [
  param('id').isInt({ min: 1 }).withMessage('id must be a whole number of 1 or more.').toInt(),
];

const titleRule = body('title')
  .isString()
  .withMessage('title must be text.')
  .bail()
  .isLength({ min: 3, max: 100 })
  .withMessage('title must be 3 to 100 characters.');


const listRules = [
  ...pageRules,
  ...sortRules(['id', 'title', 'created_at']),
  query('q')
    .optional()
    .isString()
    .withMessage('q must be text.')
    .bail()
    .trim()
    .isLength({ max: 100 })
    .withMessage('q must be 100 characters or less.'),
];

const getRules = [
  ...idParam,
  query('include').optional().isIn(['questions']).withMessage('include must be: questions.'),
];

const createRules = [titleRule];
const updateRules = [...idParam, titleRule];

module.exports = { idParam, getRules, listRules, createRules, updateRules };