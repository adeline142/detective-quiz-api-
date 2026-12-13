// Business rules for accounts: register and log in.
const userRepository = require('../repositories/user.repository');
const passwords = require('../security/password');
const { conflict, unauthorized } = require('../errors/app-error');

// Everyone who registers by themselves is a PLAYER. The role is never
// read from the request, so nobody can sign up as ADMIN.
async function register({ school_id, full_name, email, password }) {
  const cleanEmail = email.toLowerCase();

  if (await userRepository.findBySchoolId(school_id)) {
    throw conflict('SCHOOL_ID_TAKEN', 'That school ID already has an account.');
  }
  if (await userRepository.findByEmail(cleanEmail)) {
    throw conflict('EMAIL_TAKEN', 'That email is already used by another account.');
  }

  const password_hash = await passwords.hash(password);
  return userRepository.create({
    school_id,
    full_name,
    email: cleanEmail,
    role: 'PLAYER',
    password_hash,
  });
}

// Same 401 for a wrong password and for an unknown school ID, so nobody
// can find out which school IDs have accounts.
async function login({ school_id, password }) {
  const user = await userRepository.findForLogin(school_id);
  const ok = await passwords.matches(password, user ? user.password_hash : null);
  if (!user || !ok) {
    throw unauthorized('School ID or password is wrong.', 'INVALID_CREDENTIALS');
  }
  return user;
}

module.exports = { register, login };