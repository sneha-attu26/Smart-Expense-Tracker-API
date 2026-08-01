const { readData, writeData } = require('../utils/fileStore');
const { dataFilePath } = require('../config');

async function findAll() {
  return readData(dataFilePath);
}

async function findById(id) {
  const expenses = await readData(dataFilePath);
  return expenses.find((e) => e.id === id) || null;
}

async function create(expense) {
  const expenses = await readData(dataFilePath);
  expenses.push(expense);
  await writeData(dataFilePath, expenses);
  return expense;
}

async function update(id, changes) {
  const expenses = await readData(dataFilePath);
  const index = expenses.findIndex((e) => e.id === id);
  if (index === -1) return null;

  expenses[index] = { ...expenses[index], ...changes };
  await writeData(dataFilePath, expenses);
  return expenses[index];
}

async function findByIdempotencyKey(userId, idempotencyKey) {
  const expenses = await readData(dataFilePath);
  return (
    expenses.find(
      (e) => e.userId === userId && e.idempotencyKey === idempotencyKey
    ) || null
  );
}

module.exports = { findAll, findById, findByIdempotencyKey, create, update };