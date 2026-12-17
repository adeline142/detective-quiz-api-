jest.mock('sequelize', () => {
  class UniqueConstraintError extends Error {}
  return { UniqueConstraintError };
});

jest.mock('../../src/repositories/player.repository', () => ({
  findSeat: jest.fn(),
  findRunningSeatElsewhere: jest.fn(),
  countBySession: jest.fn(),
  create: jest.fn(),
  listBySession: jest.fn(),
}));

jest.mock('../../src/services/session.service', () => ({
  findOrFail: jest.fn(),
  normalize: jest.fn(),
}));

jest.mock('../../src/errors/db-errors', () => ({
  constraintOf: jest.fn(),
}));

const playerRepository = require('../../src/repositories/player.repository');
const sessionService = require('../../src/services/session.service');
const playerService = require('../../src/services/player.service');

const baseSession = {
  game_session_id: 10,
  status: 'LOBBY',
  max_players: 4,
};

const baseUser = { user_id: 7 };

beforeEach(() => {
  jest.clearAllMocks();
  sessionService.findOrFail.mockResolvedValue(baseSession);
  sessionService.normalize.mockReturnValue('LOBBY');
  playerRepository.findSeat.mockResolvedValue(null);
  playerRepository.findRunningSeatElsewhere.mockResolvedValue(null);
  playerRepository.countBySession.mockResolvedValue(1);
});

test('join returns existing seat with created: false when player already has seat', async () => {
  const existingSeat = { seat_id: 99, user_id: 7 };
  playerRepository.findSeat.mockResolvedValue(existingSeat);

  const res = await playerService.join('ABC123', 'Sleuth', baseUser);
  expect(res).toEqual({ session: baseSession, player: existingSeat, created: false });
  expect(playerRepository.create).not.toHaveBeenCalled();
});

test('join throws ALREADY_IN_GAME when player has running seat elsewhere', async () => {
  playerRepository.findRunningSeatElsewhere.mockResolvedValue({ seat_id: 50 });

  await expect(
    playerService.join('ABC123', 'Sleuth', baseUser)
  ).rejects.toMatchObject({ code: 'ALREADY_IN_GAME' });
});

test('join throws SESSION_FULL when session reached max_players', async () => {
  playerRepository.countBySession.mockResolvedValue(4);

  await expect(
    playerService.join('ABC123', 'Sleuth', baseUser)
  ).rejects.toMatchObject({ code: 'SESSION_FULL' });
});

test('join creates new player seat with created: true when valid', async () => {
  const createdPlayer = { seat_id: 101, nickname: 'Sleuth' };
  playerRepository.create.mockResolvedValue(createdPlayer);

  const res = await playerService.join('ABC123', 'Sleuth', baseUser);
  expect(playerRepository.create).toHaveBeenCalledWith({
    game: 10,
    user_id: 7,
    nickname: 'Sleuth',
  });
  expect(res).toEqual({ session: baseSession, player: createdPlayer, created: true });
});