jest.mock('../../src/repositories/question-set.repository', () => ({
  findById: jest.fn(),
  findByIdWithQuestions: jest.fn(),
  countGames: jest.fn(),
  search: jest.fn(),
  create: jest.fn(),
  update: jest.fn(),
  remove: jest.fn(),
}));

const questionSetRepository = require('../../src/repositories/question-set.repository');
const questionSetService = require('../../src/services/question-set.service');

beforeEach(() => {
  jest.clearAllMocks();
});

test('findOwned throws QUESTION_SET_NOT_FOUND when set does not exist', async () => {
  questionSetRepository.findById.mockResolvedValue(null);

  await expect(
    questionSetService.findOwned(999, { user_id: 1, role: 'HOST' })
  ).rejects.toMatchObject({
    code: 'QUESTION_SET_NOT_FOUND',
    status: 404,
  });
});

test('findOwned throws forbidden error when user is not owner and not ADMIN', async () => {
  questionSetRepository.findById.mockResolvedValue({ set_id: 1, host_id: 2 });

  await expect(
    questionSetService.findOwned(1, { user_id: 1, role: 'HOST' })
  ).rejects.toMatchObject({
    status: 403,
  });
});

test('findOwned allows ADMIN even if host_id differs', async () => {
  const record = { set_id: 1, host_id: 2 };
  questionSetRepository.findById.mockResolvedValue(record);

  const result = await questionSetService.findOwned(1, { user_id: 9, role: 'ADMIN' });
  expect(result).toBe(record);
});

test('assertNotInUse throws QUESTION_SET_IN_USE when games exist', async () => {
  questionSetRepository.countGames.mockResolvedValue(2);

  await expect(
    questionSetService.assertNotInUse({ set_id: 10 })
  ).rejects.toMatchObject({
    code: 'QUESTION_SET_IN_USE',
    status: 409,
  });
});

test('create attaches host_id from current user', async () => {
  questionSetRepository.create.mockResolvedValue({ set_id: 5, title: 'Case 1', host_id: 3 });

  const created = await questionSetService.create({ title: 'Case 1' }, { user_id: 3 });
  expect(questionSetRepository.create).toHaveBeenCalledWith({ title: 'Case 1', host_id: 3 });
  expect(created.host_id).toBe(3);
});
