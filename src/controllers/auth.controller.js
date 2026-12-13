// Reads the request, calls ONE service, picks the status.
const { matchedData } = require('express-validator');
const authService = require('../services/auth.service');
const token = require('../security/token');
const env = require('../config/env');

// Only these fields ever leave the API. password_hash is never one of them.
function toJson(user) {
  return {
    user_id: user.user_id,
    school_id: user.school_id,
    full_name: user.full_name,
    email: user.email,
    role: user.role,
  };
}

async function register(req, res) {
  const data = matchedData(req, { locations: ['body'] });
  const user = await authService.register(data);
  res.status(201).json({ user: toJson(user) });
}

async function login(req, res) {
  const data = matchedData(req, { locations: ['body'] });
  const user = await authService.login(data);
  res.status(200).json({
    token: token.issue(user),
    token_type: 'Bearer',
    expires_in: env.jwt.expiresIn,
    user: toJson(user),
  });
}

async function me(req, res) {
  res.status(200).json({ user: toJson(req.account) });
}

module.exports = { register, login, me, toJson };