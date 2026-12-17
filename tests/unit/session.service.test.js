jest.mock('sequelize', () => {
  class UniqueConstraintError extends Error {}
  return { UniqueConstraintError };
});

jest.mock('../../src/repositories/session.repository', () => ({
  findByCode: jest.fn(),
  create: jest.fn(),
  update: jest.fn(),
}));

jest.mock('../../src/repositories/gameplay.repository', () => ({
  findSet: jest.fn(),
  countQuestions: jest.fn(),
}));

const sessionRepository = require('../../src/repositories/session.repository');
const gameplayRepository = require('../../src/repositories/gameplay.repository');
const sessionService = require('../../src/services/session.service');

beforeEach(() => {
  jest.clearAllMocks();
});

test('normalize maps IN_PROGRESS to RUNNING', () => {
  expect(sessionService.normalize('IN_PROGRESS')).toBe('RUNNING');
  expect(sessionService.normalize('LOBBY')).toBe('LOBBY');
});

test('findOrFail throws SESSION_NOT_FOUND when code does not exist', async () => {
  sessionRepository.findByCode.mockResolvedValue(null);

  await expect(sessionService.findOrFail('999999')).rejects.toMatchObject({
    code: 'SESSION_NOT_FOUND',
  });
});

test('changeStatus rejects invalid transition and updates fields when starting RUNNING', async () => {
  const session = { game_session_id: 1, status: 'LOBBY' };
  sessionRepository.findByCode.mockResolvedValue(session);
  sessionRepository.update.mockResolvedValue({ ...session, status: 'RUNNING', current_position: 1 });

  await expect(sessionService.changeStatus('111111', 'LOBBY')).rejects.toMatchObject({
    code: 'INVALID_STATUS_CHANGE',
  });

  await sessionService.changeStatus('111111', 'RUNNING');
  expect(sessionRepository.update).toHaveBeenCalledWith(
    session,
    expect.objectContaining({
      status: 'RUNNING',
      current_position: 1,
      started_at: expect.any(Date),
      question_started_at: expect.any(Date),
    })
  );
});

test('advance throws NOT_NEXT_QUESTION when position is not current_position + 1', async () => {
  sessionRepository.findByCode.mockResolvedValue({
    game_session_id: 2,
    status: 'RUNNING',
    set_id: 5,
    current_position: 1,
  });

  await expect(sessionService.advance('222222', 3)).rejects.toMatchObject({
    code: 'NOT_NEXT_QUESTION',
  });
});