const { sequelize } = require('../models');
const questionRepository = require('../repositories/question.repository');
const questionSetService = require('./question-set.service');
const { notFound } = require('../errors/app-error');

async function findOrFail(setId, questionId) {
  const question = await questionRepository.findInSet(setId, questionId);
  if (!question) {
    throw notFound(
      'QUESTION_NOT_FOUND',
      'No question ' + questionId + ' in question set ' + setId + '.'
    );
  }
  return question;
}

async function list(setId, user, query) {
  await questionSetService.findOwned(setId, user);
  return questionRepository.listBySet(setId, query);
}


async function create(setId, data, user) {
  const questionSet = await questionSetService.findOwned(setId, user);
  await questionSetService.assertNotInUse(questionSet);

  const { choices, ...fields } = data;
  return sequelize.transaction(async (t) => {
    const position = (await questionRepository.maxPosition(setId, t)) + 1;
    const question = await questionRepository.create({ ...fields, set_id: setId, position }, t);
    await questionRepository.createChoices(question.question_id, choices, t);
    return questionRepository.findInSet(setId, question.question_id, t);
  });
}

async function update(setId, questionId, changes, user) {
  const questionSet = await questionSetService.findOwned(setId, user);
  await questionSetService.assertNotInUse(questionSet);
  const question = await findOrFail(setId, questionId);

  const { choices, ...fields } = changes;
  return sequelize.transaction(async (t) => {
    if (Object.keys(fields).length > 0) {
      await questionRepository.update(question, fields, t);
    }
    if (choices) {
      await questionRepository.removeChoices(questionId, t);
      await questionRepository.createChoices(questionId, choices, t);
    }
    return questionRepository.findInSet(setId, questionId, t);
  });
}

async function remove(setId, questionId, user) {
  const questionSet = await questionSetService.findOwned(setId, user);
  await questionSetService.assertNotInUse(questionSet);
  const question = await findOrFail(setId, questionId);

  await sequelize.transaction(async (t) => {
    await questionRepository.remove(question, t);
    await questionRepository.renumber(setId, t);
  });
}

module.exports = { list, create, update, remove };