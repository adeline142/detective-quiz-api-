const { Question, Choice } = require('../models');
const { toOffset } = require('../utils/paginate');


const withChoices = [{ model: Choice, as: 'choices', separate: true, order: [['position', 'ASC']] }];

const SORT_COLUMNS = { id: 'question_id', position: 'position', base_points: 'base_points' };

function listBySet(setId, { sort = 'position', order = 'asc', page, limit }) {
  return Question.findAndCountAll({
    where: { set_id: setId },
    include: withChoices,
    order: [[SORT_COLUMNS[sort], order.toUpperCase()]],
    ...toOffset({ page, limit }),
  });
}

function findInSet(setId, questionId, transaction) {
  return Question.findOne({
    where: { question_id: questionId, set_id: setId },
    include: withChoices,
    transaction,
  });
}

async function maxPosition(setId, transaction) {
  const max = await Question.max('position', { where: { set_id: setId }, transaction });
  return Number(max) || 0;
}

function create(data, transaction) {
  return Question.create(data, { transaction });
}

function createChoices(questionId, choices, transaction) {
  const rows = choices.map((choice, index) => ({
    question_id: questionId,
    text: choice.text,
    is_correct: choice.is_correct,
    position: index + 1,
  }));
  return Choice.bulkCreate(rows, { transaction });
}

function removeChoices(questionId, transaction) {
  return Choice.destroy({ where: { question_id: questionId }, transaction });
}

function update(question, changes, transaction) {
  return question.update(changes, { transaction });
}

function remove(question, transaction) {
  return question.destroy({ transaction });
}


async function renumber(setId, transaction) {
  const rows = await Question.findAll({
    where: { set_id: setId },
    order: [['position', 'ASC'], ['question_id', 'ASC']],
    transaction,
  });
  for (let i = 0; i < rows.length; i += 1) {
    if (rows[i].position !== i + 1) {
      await rows[i].update({ position: i + 1 }, { transaction });
    }
  }
}

module.exports = {
  listBySet,
  findInSet,
  maxPosition,
  create,
  createChoices,
  removeChoices,
  update,
  remove,
  renumber,
};