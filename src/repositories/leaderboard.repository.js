const { Seat } = require('../models');

function listSeats(gameSessionId) {
  return Seat.findAll({
    where: { game: gameSessionId },
    order: [
      ['score', 'DESC'],
      ['seat_id', 'ASC'],
    ],
  });
}

module.exports = { listSeats };