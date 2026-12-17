const { query } = require('express-validator');
const { codeParam } = require('./session.validator');

const leaderboardRules = [
  ...codeParam,
  query('limit')
    .optional()
    .isInt({ min: 1, max: 100 })
    .withMessage('limit must be a whole number from 1 to 100.')
    .toInt(),
];

module.exports = { leaderboardRules };