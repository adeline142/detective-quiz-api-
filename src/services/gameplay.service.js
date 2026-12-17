const { UniqueConstraintError } = require('sequelize');
const sessionService = require('./session.service');
const gameplayRepository = require('../repositories/gameplay.repository');
const { pointsFor } = require('../utils/scoring');
const { badRequest, forbidden, notFound, conflict } = require('../errors/app-error');


async function findRunningGame(code) {
  const session = await sessionService.findOrFail(code);
  const status = sessionService.normalize(session.status);
  if (status === 'CLOSED') throw conflict('SESSION_ENDED', 'This game has ended.');
  if (status !== 'RUNNING') throw conflict('SESSION_NOT_RUNNING', 'The game has not started.');
  if (!session.set_id) throw conflict('NO_QUESTION_SET', 'This game has no question set.');
  return session;
}


async function getCurrentQuestion(code, user) {
  const session = await findRunningGame(code);
  if (user.role === 'PLAYER') {
    const seat = await gameplayRepository.findSeat(session.game_session_id, user.user_id);
    if (!seat) throw forbidden('You are not seated in this game.');
  }
  const total = await gameplayRepository.countQuestions(session.set_id);
  const question = await gameplayRepository.findQuestionAt(session.set_id, session.current_position);
  if (!question) {
    throw notFound('QUESTION_NOT_FOUND', 'This game has no question number ' + session.current_position + '.');
  }
  return { session, question, total };
}

async function submitAnswer(code, user, input) {
  const session = await findRunningGame(code);

  const seat = await gameplayRepository.findSeat(session.game_session_id, user.user_id);
  if (!seat) throw forbidden('You are not seated in this game.');

  const question = await gameplayRepository.findQuestionAt(session.set_id, session.current_position);
  if (!question || question.question_id !== input.questionId) {
    throw conflict('NOT_CURRENT_QUESTION', 'That is not the question the game is on.');
  }

  const choice = question.choices.find((item) => item.choice_id === input.choiceId);
  if (!choice) {
    throw badRequest('INVALID_CHOICE', 'That choice does not belong to this question.');
  }

  const already = await gameplayRepository.findAnswer(seat.seat_id, question.question_id);
  if (already) throw conflict('ALREADY_ANSWERED', 'You already answered this question.');

  const elapsedMs = Date.now() - new Date(session.question_started_at).getTime();
  const points = pointsFor(question, choice.is_correct, elapsedMs);
  const total = await gameplayRepository.countQuestions(session.set_id);

  try {
    const saved = await gameplayRepository.recordAnswer({
      seat,
      question,
      choice,
      isCorrect: choice.is_correct,
      elapsedMs,
      points,
      total,
    });
    return { correct: choice.is_correct, points, score: saved.score, completed: saved.completed };
  } catch (error) {
    
    if (error instanceof UniqueConstraintError) {
      throw conflict('ALREADY_ANSWERED', 'You already answered this question.');
    }
    throw error;
  }
}

module.exports = { findRunningGame, getCurrentQuestion, submitAnswer };