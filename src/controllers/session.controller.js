const { matchedData } = require('express-validator');
const sessionService = require('../services/session.service');

function toJson(session) {
  return {
    code: session.session_code,
    status: sessionService.normalize(session.status),
    max_players: session.max_players,
    set_id: session.set_id,
    current_position: session.current_position,
    started_at: session.started_at,
    ended_at: session.ended_at,
  };
}

async function create(req, res) {
  const data = matchedData(req, { locations: ['body'] });
  const session = await sessionService.create(data);
  res.status(201).json(toJson(session));
}

async function get(req, res) {
  const { code } = matchedData(req, { locations: ['params'] });
  const session = await sessionService.get(code);
  res.status(200).json(toJson(session));
}

async function changeStatus(req, res) {
  const { code } = matchedData(req, { locations: ['params'] });
  const { status, current_position: position } = matchedData(req, { locations: ['body'] });
  const session =
    position !== undefined
      ? await sessionService.advance(code, position)
      : await sessionService.changeStatus(code, status);
  res.status(200).json(toJson(session));
}

module.exports = { create, get, changeStatus };