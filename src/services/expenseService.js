  const expenseRepository = require('../repositories/expenseRepository');
  const { createExpense } = require('../models/Expense');
  const { toCents, toDollars } = require('../utils/money');
  const AppError = require('../utils/AppError');
  const auditService = require('./auditService');

  /**
   * Converts internal (cents) representation to API-facing (dollars) shape.
   */
  function toResponseShape(expense) {
    return {
      ...expense,
      amount: toDollars(expense.amountInCents),
      amountInCents: undefined, // hide internal representation
    };
  }

  async function create({ userId, title, category, date, amount, idempotencyKey }) {
  if (idempotencyKey) {
    const existing = await expenseRepository.findByIdempotencyKey(userId, idempotencyKey);
    if (existing) {
      return { expense: toResponseShape(existing), isDuplicate: true };
    }
  }

  const expense = createExpense({
    userId,
    title,
    category,
    date,
    amountInCents: toCents(amount),
    idempotencyKey,
  });

  const saved = await expenseRepository.create(expense);

  await auditService.record({
    action: 'EXPENSE_CREATED',
    userId,
    resourceType: 'expense',
    resourceId: saved.id,
  });

  return { expense: toResponseShape(saved), isDuplicate: false };
}
  async function getAll({ userId, category, page, limit, sortBy, sortOrder }) {
    const expenses = await expenseRepository.findAll();

    let filtered = expenses.filter((e) => e.userId === userId && e.deletedAt === null);

    if (category) {
      filtered = filtered.filter((e) => e.category === category);
    }

    filtered.sort((a, b) => {
      const field = sortBy === 'amount' ? 'amountInCents' : 'createdAt';
      const direction = sortOrder === 'asc' ? 1 : -1;
      return a[field] > b[field] ? direction : a[field] < b[field] ? -direction : 0;
    });

    const total = filtered.length;
    const start = (page - 1) * limit;
    const paginated = filtered.slice(start, start + limit);

    return {
      data: paginated.map(toResponseShape),
      pagination: {
        page,
        limit,
        total,
        totalPages: Math.ceil(total / limit),
      },
    };
  }

  async function getTotals({ userId }) {
    const expenses = await expenseRepository.findAll();
    const active = expenses.filter((e) => e.userId === userId && e.deletedAt === null);

    const overallCents = active.reduce((sum, e) => sum + e.amountInCents, 0);

    const byCategoryCents = active.reduce((acc, e) => {
      acc[e.category] = (acc[e.category] || 0) + e.amountInCents;
      return acc;
    }, {});

    const byCategory = Object.fromEntries(
      Object.entries(byCategoryCents).map(([category, cents]) => [category, toDollars(cents)])
    );

    return {
      overall: toDollars(overallCents),
      byCategory,
    };
  }

  async function remove({ userId, id }) {
    const expense = await expenseRepository.findById(id);

    if (!expense || expense.deletedAt !== null || expense.userId !== userId) {
      throw new AppError('Expense not found', 404, 'EXPENSE_NOT_FOUND');
    }

    await expenseRepository.update(id, { deletedAt: new Date().toISOString() });

    await auditService.record({
    action: 'EXPENSE_DELETED',
    userId,
    resourceType: 'expense',
    resourceId: id,
});
  }

  module.exports = { create, getAll, getTotals, remove, toResponseShape };
