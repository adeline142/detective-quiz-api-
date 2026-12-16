const { Op } = require('sequelize');
const { QuestionSet, Question, Choice, GameSession } = require('../models');
const { toOffset } = require('../utils/paginate');


const SORT_COLUMNS = { id: 'set_id', title: 'title', created_at: 'created_at' };


function escapeLike(text) {
  return text.replace(/[\\%_]/g, '\\$&');
}

function search({ hostId, q, sort = 'id', order = 'asc', page, limit }) {
  const where = {};
  if (hostId) where.host_id = hostId;
  if (q) where.title = { [Op.iLike]: '%' + escapeLike(q) + '%' };

  return QuestionSet.findAndCountAll({
    where,
    order: [[SORT_COLUMNS[sort], order.toUpperCase()]],
    ...toOffset({ page, limit }),
  });
}

function findById(id) {
  return QuestionSet.findByPk(id);
}


function findByIdWithQuestions(id) {
  return QuestionSet.findByPk(id, {
    include: [{ model: Question, as: 'questions', include: [{ model: Choice, as: 'choices' }] }],
    order: [
      [{ model: Question, as: 'questions' }, 'position', 'ASC'],
      [{ model: Question, as: 'questions' }, { model: Choice, as: 'choices' }, 'position', 'ASC'],
    ],
  });
}

function countGames(setId) {
  return GameSession.count({ where: { set_id: setId } });
}

function create(data) {
  return QuestionSet.create(data);
}

function update(questionSet, changes) {
  return questionSet.update(changes);
}

function remove(questionSet) {
  return questionSet.destroy();
}

module.exports = { search, findById, findByIdWithQuestions, countGames, create, update, remove };