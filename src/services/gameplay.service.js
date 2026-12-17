const sessionService = require('./session.service');
const gameplayRepository = require('../repositories/gameplay.repository');
const { forbidden, notFound, conflict } = require('../errors/app-error');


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

module.exports = { findRunningGame, getCurrentQuestion };