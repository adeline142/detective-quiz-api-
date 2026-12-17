const { body } = require('express-validator');
const { codeParam } = require('./session.validator');

const answerRules = [
  ...codeParam,
  body('question_id')
    .exists()
    .withMessage('question_id is required.')
    .bail()
    .isInt({ min: 1 })
    .withMessage('question_id must be a whole number.')
    .toInt(),
  body('choice_id')
    .exists()
    .withMessage('choice_id is required.')
    .bail()
    .isInt({ min: 1 })
    .withMessage('choice_id must be a whole number.')
    .toInt(),
];

module.exports = { answerRules };