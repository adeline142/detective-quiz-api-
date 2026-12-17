const { Question, Choice, QuestionSet, Seat } = require('../models');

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

function findSeat(gameSessionId, userId) {
  return Seat.findOne({ where: { game: gameSessionId, user_id: userId } });
}

module.exports = { findSet, countQuestions, findQuestionAt, findSeat };