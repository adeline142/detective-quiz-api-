const sessionService = require('./session.service');
const leaderboardRepository = require('../repositories/leaderboard.repository');
const { rankScores } = require('../utils/ranking');

async function getLeaderboard(code, limit) {
  const session = await sessionService.findOrFail(code);
  const seats = await leaderboardRepository.listSeats(session.game_session_id);
  const ranked = rankScores(
    seats.map((seat) => ({ nickname: seat.nickname, score: seat.score, completed: seat.completed }))
  );
  return ranked.slice(0, limit);
}

module.exports = { getLeaderboard };