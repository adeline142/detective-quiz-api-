const { matchedData } = require('express-validator');
const leaderboardService = require('../services/leaderboard.service');

async function getLeaderboard(req, res) {
  const { code } = matchedData(req, { locations: ['params'] });
  const query = matchedData(req, { locations: ['query'] });
  const limit = query.limit !== undefined ? query.limit : 10;
  const rows = await leaderboardService.getLeaderboard(code, limit);
  res.status(200).json({ code, data: rows });
}

module.exports = { getLeaderboard };