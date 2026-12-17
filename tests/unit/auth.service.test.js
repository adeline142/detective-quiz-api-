jest.mock('../../src/repositories/user.repository', () => ({
  findBySchoolId: jest.fn(),
  findByEmail: jest.fn(),
  create: jest.fn(),
  findForLogin: jest.fn(),
}));

jest.mock('../../src/security/password', () => ({
  hash: jest.fn(),
  matches: jest.fn(),
}));

const userRepository = require('../../src/repositories/user.repository');
const passwords = require('../../src/security/password');
const authService = require('../../src/services/auth.service');

beforeEach(() => {
  jest.clearAllMocks();
});

test('register throws SCHOOL_ID_TAKEN when school_id already exists', async () => {
  userRepository.findBySchoolId.mockResolvedValue({ user_id: 1 });

  await expect(
    authService.register({
      school_id: '2023-0001',
      full_name: 'Ada Lovelace',
      email: 'ADA@EXAMPLE.COM',
      password: 'Password123!',
    })
  ).rejects.toMatchObject({ code: 'SCHOOL_ID_TAKEN' });
});

test('register throws EMAIL_TAKEN when lowercase email already exists', async () => {
  userRepository.findBySchoolId.mockResolvedValue(null);
  userRepository.findByEmail.mockResolvedValue({ user_id: 2 });

  await expect(
    authService.register({
      school_id: '2023-0002',
      full_name: 'Grace Hopper',
      email: 'Grace@Example.com',
      password: 'Password123!',
    })
  ).rejects.toMatchObject({ code: 'EMAIL_TAKEN' });
  expect(userRepository.findByEmail).toHaveBeenCalledWith('grace@example.com');
});

test('register hashes password and creates PLAYER with lowercase email', async () => {
  userRepository.findBySchoolId.mockResolvedValue(null);
  userRepository.findByEmail.mockResolvedValue(null);
  passwords.hash.mockResolvedValue('hashed_pw');
  userRepository.create.mockResolvedValue({
    user_id: 3,
    school_id: '2023-0003',
    role: 'PLAYER',
  });

  const created = await authService.register({
    school_id: '2023-0003',
    full_name: 'Alan Turing',
    email: 'ALAN@EXAMPLE.COM',
    password: 'SecretPassword1',
  });

  expect(userRepository.create).toHaveBeenCalledWith({
    school_id: '2023-0003',
    full_name: 'Alan Turing',
    email: 'alan@example.com',
    role: 'PLAYER',
    password_hash: 'hashed_pw',
  });
  expect(created.role).toBe('PLAYER');
});

test('login throws INVALID_CREDENTIALS when user is missing or password mismatches', async () => {
  userRepository.findForLogin.mockResolvedValue(null);

  await expect(
    authService.login({ school_id: 'missing', password: 'pw' })
  ).rejects.toMatchObject({ code: 'INVALID_CREDENTIALS' });

  userRepository.findForLogin.mockResolvedValue({
    user_id: 1,
    password_hash: 'hashed_pw',
  });
  passwords.matches.mockResolvedValue(false);

  await expect(
    authService.login({ school_id: '2023-0001', password: 'wrong' })
  ).rejects.toMatchObject({ code: 'INVALID_CREDENTIALS' });
});

test('login returns user when credentials match', async () => {
  const user = { user_id: 1, school_id: '2023-0001', password_hash: 'hashed_pw' };
  userRepository.findForLogin.mockResolvedValue(user);
  passwords.matches.mockResolvedValue(true);

  const result = await authService.login({ school_id: '2023-0001', password: 'right' });
  expect(result).toBe(user);
});