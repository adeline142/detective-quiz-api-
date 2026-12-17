jest.mock('sequelize', () => {
  class UniqueConstraintError extends Error {}
  return { UniqueConstraintError };
});

jest.mock('../../src/services/session.service', () => ({
  findOrFail: jest.fn(),
  normalize: jest.fn(),
}));

jest.mock('../../src/repositories/gameplay.repository', () => ({
  findSeat: jest.fn(),
  countQuestions: jest.fn(),
  findQuestionAt: jest.fn(),
  findAnswer: jest.fn(),
  recordAnswer: jest.fn(),
}));

jest.mock('../../src/utils/scoring', () => ({
  pointsFor: jest.fn(),
}));

const sessionService = require('../../src/services/session.service');
const gameplayRepository = require('../../src/repositories/gameplay.repository');
const { pointsFor } = require('../../src/utils/scoring');
const gameplayService = require('../../src/services/gameplay.service');

const runningSession = {
  game_session_id: 12,
  status: 'RUNNING',
  set_id: 4,
  current_position: 1,
  question_started_at: new Date().toISOString(),
};

beforeEach(() => {
  jest.clearAllMocks();
  sessionService.findOrFail.mockResolvedValue({ ...runningSession });
  sessionService.normalize.mockReturnValue('RUNNING');
});

test('findRunningGame throws SESSION_ENDED when session is CLOSED', async () => {
  sessionService.normalize.mockReturnValue('CLOSED');

  await expect(gameplayService.findRunningGame('111222')).rejects.toMatchObject({
    code: 'SESSION_ENDED',
  });
});

test('getCurrentQuestion throws forbidden when PLAYER is not seated', async () => {
  gameplayRepository.findSeat.mockResolvedValue(null);

  await expect(
    gameplayService.getCurrentQuestion('111222', { user_id: 8, role: 'PLAYER' })
  ).rejects.toMatchObject({ status: 403 });
});

test('submitAnswer throws INVALID_CHOICE when choiceId does not belong to question', async () => {
  gameplayRepository.findSeat.mockResolvedValue({ seat_id: 3 });
  gameplayRepository.findQuestionAt.mockResolvedValue({
    question_id: 10,
    choices: [{ choice_id: 1, is_correct: true }],
  });

  await expect(
    gameplayService.submitAnswer(
      '111222',
      { user_id: 8, role: 'PLAYER' },
      { questionId: 10, choiceId: 999 }
    )
  ).rejects.toMatchObject({ code: 'INVALID_CHOICE' });
});

test('submitAnswer records answer and returns result when valid', async () => {
  const question = {
    question_id: 10,
    choices: [{ choice_id: 1, is_correct: true }],
  };
  gameplayRepository.findSeat.mockResolvedValue({ seat_id: 3 });
  gameplayRepository.findQuestionAt.mockResolvedValue(question);
  gameplayRepository.findAnswer.mockResolvedValue(null);
  pointsFor.mockReturnValue(150);
  gameplayRepository.countQuestions.mockResolvedValue(5);
  gameplayRepository.recordAnswer.mockResolvedValue({ score: 150, completed: false });

  const res = await gameplayService.submitAnswer(
    '111222',
    { user_id: 8, role: 'PLAYER' },
    { questionId: 10, choiceId: 1 }
  );

  expect(gameplayRepository.recordAnswer).toHaveBeenCalledWith(
    expect.objectContaining({
      seat: { seat_id: 3 },
      question,
      choice: { choice_id: 1, is_correct: true },
      isCorrect: true,
      points: 150,
      total: 5,
    })
  );
  expect(res).toEqual({ correct: true, points: 150, score: 150, completed: false });
});