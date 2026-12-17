const { sequelize, Question, Choice, QuestionSet, Seat, Answer } = require('../models');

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

function findAnswer(seatId, questionId) {
  return Answer.findOne({ where: { seat_id: seatId, question_id: questionId } });
}


function recordAnswer(data) {
  return sequelize.transaction(async (t) => {
    await Answer.create(
      {
        seat_id: data.seat.seat_id,
        question_id: data.question.question_id,
        choice_id: data.choice.choice_id,
        is_correct: data.isCorrect,
        elapsed_ms: data.elapsedMs,
        points: data.points,
      },
      { transaction: t }
    );
    await data.seat.increment('score', { by: data.points, transaction: t });
    const answered = await Answer.count({ where: { seat_id: data.seat.seat_id }, transaction: t });
    if (answered >= data.total) {
      await data.seat.update({ completed: true }, { transaction: t });
    }
    await data.seat.reload({ transaction: t });
    return { score: data.seat.score, completed: data.seat.completed };
  });
}

module.exports = {
  findSet,
  countQuestions,
  findQuestionAt,
  findSeat,
  findAnswer,
  recordAnswer,
};