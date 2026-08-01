const { v4: uuidv4 } = require('uuid');

/**
 * Factory function for creating a well-formed Expense object.
 * Keeps the shape of an "Expense" defined in one place.
 *
 * `date` = the calendar date the expense occurred (YYYY-MM-DD), supplied by the client.
 * `createdAt` = system timestamp of when the record was created (unrelated to `date`).
 */
function createExpense({
  userId,
  title,
  category,
  date,
  amountInCents,
  currency = 'USD',
  idempotencyKey = null
}) {
  const now = new Date().toISOString();

  return {
    id: uuidv4(),
    userId,
    title,
    category,
    date,
    amountInCents,
    currency,
    createdAt: now,
    updatedAt: now,
    deletedAt: null,
    idempotencyKey,
  };
}

module.exports = { createExpense };