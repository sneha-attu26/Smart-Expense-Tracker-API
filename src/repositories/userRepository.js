const { readData, writeData } = require('../utils/fileStore');
const { usersFilePath } = require('../config');

async function findByEmail(email) {
  const users = await readData(usersFilePath);
  return users.find((u) => u.email === email) || null;
}

async function create(user) {
  const users = await readData(usersFilePath);
  users.push(user);
  await writeData(usersFilePath, users);
  return user;
}

module.exports = { findByEmail, create };