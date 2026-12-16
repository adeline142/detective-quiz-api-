const questionSetRepository = require('../repositories/question-set.repository');
const { notFound, forbidden, conflict } = require('../errors/app-error');

async function findOrFail(id) {
  const questionSet = await questionSetRepository.findById(id);
  if (!questionSet) {
    throw notFound('QUESTION_SET_NOT_FOUND', 'No question set has the id ' + id + '.');
  }
  return questionSet;
}

function isOwner(questionSet, user) {
  return questionSet.host_id === user.user_id || user.role === 'ADMIN';
}

async function findOwned(id, user) {
  const questionSet = await findOrFail(id);
  if (!isOwner(questionSet, user)) {
    throw forbidden('This question set belongs to another host.');
  }
  return questionSet;
}


async function assertNotInUse(questionSet) {
  const games = await questionSetRepository.countGames(questionSet.set_id);
  if (games > 0) {
    throw conflict('QUESTION_SET_IN_USE', 'A game already uses this question set, so it cannot be changed.');
  }
}

function list(user, query) {
  return questionSetRepository.search({
    ...query,
    hostId: user.role === 'ADMIN' ? null : user.user_id,
  });
}

async function get(id, user, { include = false } = {}) {
  const questionSet = await findOwned(id, user);
  return include ? questionSetRepository.findByIdWithQuestions(id) : questionSet;
}

function create(data, user) {
  return questionSetRepository.create({ ...data, host_id: user.user_id });
}

async function update(id, changes, user) {
  const questionSet = await findOwned(id, user);
  await assertNotInUse(questionSet);
  return questionSetRepository.update(questionSet, changes);
}

async function remove(id, user) {
  const questionSet = await findOwned(id, user);
  await assertNotInUse(questionSet);
  return questionSetRepository.remove(questionSet);
}

module.exports = { list, get, create, update, remove, findOwned, assertNotInUse };
