const { body, param } = require('express-validator');
const { pageRules, sortRules } = require('./list.validator');

const setIdParam = [
  param('id').isInt({ min: 1 }).withMessage('id must be a whole number of 1 or more.').toInt(),
];

const questionIdParam = [
  ...setIdParam,
  param('questionId')
    .isInt({ min: 1 })
    .withMessage('questionId must be a whole number of 1 or more.')
    .toInt(),
];

function start(chain, name, optional) {
  return optional ? chain.optional() : chain.exists().withMessage(name + ' is required.').bail();
}


function fields(optional) {
  return [
    start(body('prompt'), 'prompt', optional)
      .isString()
      .withMessage('prompt must be text.')
      .bail()
      .trim()
      .isLength({ min: 3, max: 500 })
      .withMessage('prompt must be 3 to 500 characters.'),
    body('time_limit_seconds')
      .optional()
      .isInt({ min: 5, max: 120 })
      .withMessage('time_limit_seconds must be 5 to 120.')
      .toInt(),
    body('base_points')
      .optional()
      .isInt({ min: 10, max: 1000 })
      .withMessage('base_points must be 10 to 1000.')
      .toInt(),
    start(body('choices'), 'choices', optional)
      .isArray({ min: 2, max: 6 })
      .withMessage('choices must be a list of 2 to 6 items.')
      .bail()
      .custom((choices) => choices.filter((c) => c && c.is_correct === true).length === 1)
      .withMessage('Exactly one choice must have is_correct set to true.'),
    body('choices.*.text')
      .isString()
      .withMessage('every choice needs text.')
      .bail()
      .trim()
      .isLength({ min: 1, max: 255 })
      .withMessage('choice text must be 1 to 255 characters.'),
    body('choices.*.is_correct').isBoolean().withMessage('is_correct must be true or false.'),
  ];
}

const listRules = [...setIdParam, ...pageRules, ...sortRules(['id', 'position', 'base_points'])];
const createRules = [...setIdParam, ...fields(false)];
const updateRules = [...questionIdParam, ...fields(true)];

module.exports = { setIdParam, questionIdParam, listRules, createRules, updateRules };
