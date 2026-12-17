const { matchedData } = require('express-validator');
const questionService = require('../services/question.service');
const { envelope } = require('../utils/paginate');

function choiceToJson(choice) {
  return {
    id: choice.choice_id,
    text: choice.text,
    is_correct: choice.is_correct,
    position: choice.position,
  };
}

function toJson(question) {
  return {
    id: question.question_id,
    set_id: question.set_id,
    prompt: question.prompt,
    position: question.position,
    time_limit_seconds: question.time_limit_seconds,
    base_points: question.base_points,
    choices: (question.choices || []).map(choiceToJson),
  };
}

async function list(req, res) {
  const { id } = matchedData(req, { locations: ['params'] });
  const query = matchedData(req, { locations: ['query'] });
  const { page = 1, limit = 10 } = query;
  const { rows, count } = await questionService.list(id, req.user, { ...query, page, limit });
  res.status(200).json(envelope(rows.map(toJson), count, { page, limit }));
}

async function create(req, res) {
  const { id } = matchedData(req, { locations: ['params'] });
  const data = matchedData(req, { locations: ['body'] });
  const question = await questionService.create(id, data, req.user);
  res.status(201).json(toJson(question));
}

async function update(req, res) {
  const { id, questionId } = matchedData(req, { locations: ['params'] });
  const changes = matchedData(req, { locations: ['body'] });
  const question = await questionService.update(id, questionId, changes, req.user);
  res.status(200).json(toJson(question));
}

async function remove(req, res) {
  const { id, questionId } = matchedData(req, { locations: ['params'] });
  await questionService.remove(id, questionId, req.user);
  res.status(204).end();
}

module.exports = { list, create, update, remove, toJson };