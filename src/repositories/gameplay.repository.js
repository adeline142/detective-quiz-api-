const { Question, Choice, QuestionSet } = require('../models');

function findSet(setId) {
  return QuestionSet.findByPk(setId);
}

function countQuestions(setId) {
  return Question.count({ where: { set_id: setId } });
}

function findQuestionAt(setId, position) {
  return Question.findOne({
    where: { set_id: setId, position: position },
    include: [{ model: Choice, as: 'choices' }],
    order: [[{ model: Choice, as: 'choices' }, 'position', 'ASC']],
  });
}

module.exports = { findSet, countQuestions, findQuestionAt };