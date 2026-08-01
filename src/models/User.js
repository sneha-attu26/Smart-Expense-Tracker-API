const { v4: uuidv4 } = require('uuid');

function createUser({ email, passwordHash }) {
  const now = new Date().toISOString();
  return {
    id: uuidv4(),
    email,
    passwordHash,
    createdAt: now,
  };
}

module.exports = { createUser };