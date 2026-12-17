const crypto = require('crypto');
const { UniqueConstraintError } = require('sequelize');
const sessionRepository = require('../repositories/session.repository');
const gameplayRepository = require('../repositories/gameplay.repository');
const { notFound, conflict } = require('../errors/app-error');


function normalize(status) {
  return status === 'IN_PROGRESS' ? 'RUNNING' : status;
}


const ALLOWED = {
  LOBBY: ['RUNNING', 'CLOSED'],
  RUNNING: ['CLOSED'],
  CLOSED: [],
};


function newCode() {
  return String(crypto.randomInt(100000, 1000000));
}

async function findOrFail(code) {
  const session = await sessionRepository.findByCode(code);
  if (!session) throw notFound('SESSION_NOT_FOUND', 'No game has the code ' + code + '.');
  return session;
}


async function create(data) {
  if (data.set_id) {
    const set = await gameplayRepository.findSet(data.set_id);
    if (!set) {
      throw notFound('QUESTION_SET_NOT_FOUND', 'No question set has the id ' + data.set_id + '.');
    }
  }
  for (let attempt = 0; attempt < 10; attempt += 1) {
    const code = newCode();
    if (await sessionRepository.findByCode(code)) continue;
    try {
      return await sessionRepository.create({ ...data, session_code: code, status: 'LOBBY' });
    } catch (error) {
      if (error instanceof UniqueConstraintError) continue; // two games chose the same code
      throw error;
    }
  }
  throw new Error('Could not make a free join code.');
}

function get(code) {
  return findOrFail(code);
}

async function changeStatus(code, status) {
  const session = await findOrFail(code);
  const current = normalize(session.status);
  if (!ALLOWED[current] || !ALLOWED[current].includes(status)) {
    if (current === 'CLOSED') throw conflict('SESSION_ENDED', 'This game has ended.');
    throw conflict('INVALID_STATUS_CHANGE', 'A ' + current + ' game cannot become ' + status + '.');
  }
  const changes = { status };
  if (status === 'RUNNING') {
    changes.started_at = new Date();
    changes.current_position = 1;
    changes.question_started_at = changes.started_at;
  }
  if (status === 'CLOSED') changes.ended_at = new Date();
  return sessionRepository.update(session, changes);
}


async function advance(code, position) {
  const session = await findOrFail(code);
  const current = normalize(session.status);
  if (current === 'CLOSED') throw conflict('SESSION_ENDED', 'This game has ended.');
  if (current !== 'RUNNING') throw conflict('SESSION_NOT_RUNNING', 'Start the game first.');
  if (!session.set_id) throw conflict('NO_QUESTION_SET', 'This game has no question set.');

  if (position !== session.current_position + 1) {
    throw conflict('NOT_NEXT_QUESTION', 'The next question is number ' + (session.current_position + 1) + '.');
  }
  const total = await gameplayRepository.countQuestions(session.set_id);
  if (position > total) {
    throw conflict('NO_MORE_QUESTIONS', 'This game has only ' + total + ' questions.');
  }
  return sessionRepository.update(session, {
    current_position: position,
    question_started_at: new Date(),
  });
}

module.exports = { findOrFail, normalize, create, get, changeStatus, advance };