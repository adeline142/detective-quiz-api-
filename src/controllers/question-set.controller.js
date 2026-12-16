const { matchedData } = require('express-validator');
const questionSetService = require('../services/question-set.service');
const { envelope } = require('../utils/paginate');
const { toJson: questionToJson } = require('./question.controller');

function toJson(questionSet) {
  const json = {
    id: questionSet.set_id,
    title: questionSet.title,
    host_id: questionSet.host_id,
    picture: questionSet.picture ? '/uploads/covers/' + questionSet.picture : null,
    created_at: questionSet.created_at,
  };
  
  if (questionSet.questions) {
    json.questions = questionSet.questions.map(questionToJson);
  }
  return json;
}

async function list(req, res) {
  const query = matchedData(req, { locations: ['query'] });
  const { page = 1, limit = 10 } = query;
  const { rows, count } = await questionSetService.list(req.user, { ...query, page, limit });
  res.status(200).json(envelope(rows.map(toJson), count, { page, limit }));
}

async function get(req, res) {
  const { id } = matchedData(req, { locations: ['params'] });
  const { include } = matchedData(req, { locations: ['query'] });
  const questionSet = await questionSetService.get(id, req.user, {
    include: include === 'questions',
  });
  res.status(200).json(toJson(questionSet));
}

async function create(req, res) {
  const data = matchedData(req, { locations: ['body'] });
  const questionSet = await questionSetService.create(data, req.user);
  res.status(201).json(toJson(questionSet));
}

async function update(req, res) {
  const { id } = matchedData(req, { locations: ['params'] });
  const changes = matchedData(req, { locations: ['body'] });
  const questionSet = await questionSetService.update(id, changes, req.user);
  res.status(200).json(toJson(questionSet));
}

async function remove(req, res) {
  const { id } = matchedData(req, { locations: ['params'] });
  await questionSetService.remove(id, req.user);
  res.status(204).end();
}

async function uploadCover(req, res) {
  const { id } = matchedData(req, { locations: ['params'] });
  const questionSet = await questionSetService.setCover(id, req.file.filename, req.user);
  res.status(200).json(toJson(questionSet));
}

module.exports = { list, get, create, update, remove, uploadCover, toJson };