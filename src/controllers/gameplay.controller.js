const { matchedData } = require('express-validator');
const gameplayService = require('../services/gameplay.service');


function questionToJson(question) {
  return {
    id: question.question_id,
    prompt: question.prompt,
    time_limit_seconds: question.time_limit_seconds,
    base_points: question.base_points,
    choices: question.choices.map((choice) => ({ id: choice.choice_id, text: choice.text })),
  };
}

async function getQuestion(req, res) {
  const { code } = matchedData(req, { locations: ['params'] });
  const result = await gameplayService.getCurrentQuestion(code, req.user);
  res.status(200).json({
    position: result.session.current_position,
    total: result.total,
    started_at: result.session.question_started_at,
    question: questionToJson(result.question),
  });
}

async function submitAnswer(req, res) {
  const { code } = matchedData(req, { locations: ['params'] });
  const body = matchedData(req, { locations: ['body'] });
  const result = await gameplayService.submitAnswer(code, req.user, {
    questionId: body.question_id,
    choiceId: body.choice_id,
  });
  res.status(201).json(result);
}

module.exports = { getQuestion, submitAnswer };