// Business rules for managing accounts (ADMIN only).
const userRepository = require('../repositories/user.repository');
const { conflict, notFound } = require('../errors/app-error');

function list() {
  return userRepository.findAll();
}

// An admin may not change their own role, so the system can never be
// left without an administrator by accident.
async function changeRole(actorId, targetId, role) {
  if (actorId === targetId) {
    throw conflict('CANNOT_CHANGE_OWN_ROLE', 'You cannot change your own role.');
  }
  const user = await userRepository.findById(targetId);
  if (!user) {
    throw notFound('USER_NOT_FOUND', 'No account has that id.');
  }
  return userRepository.update(user, { role });
}

module.exports = { list, changeRole };