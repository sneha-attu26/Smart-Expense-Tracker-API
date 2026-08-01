const expenseService = require('../services/expenseService');

async function listExpenses(req, res, next) {
  try {
    const userId = req.user.id;
    const { category, page, limit, sortBy, sortOrder } = req.query;
    console.log(req.query);
    const result = await expenseService.getAll({ userId, category, page, limit, sortBy, sortOrder });

    res.status(200).json(result);
  } catch (err) {
    next(err);
  }
}

async function getTotals(req, res, next) {
  try {
    const userId = req.user.id;
    const totals = await expenseService.getTotals({ userId });
    res.status(200).json({ data: totals });
  } catch (err) {
    next(err);
  }
}

async function deleteExpense(req, res, next) {
  try {
    const userId = req.user.id;
    const { id } = req.params;

    await expenseService.remove({ userId, id });

    res.status(204).send();
  } catch (err) {
    next(err);
  }
}

async function createExpense(req, res, next) {
  try {
    const userId = req.user.id;
    const { title, category, date, amount, idempotencyKey } = req.body;

    const { expense, isDuplicate } = await expenseService.create({
      userId,
      title,
      category,
      date,
      amount,
      idempotencyKey,
    });

    res.status(isDuplicate ? 200 : 201).json({ data: expense });
  } catch (err) {
    next(err);
  }
}

module.exports = { createExpense, listExpenses, getTotals, deleteExpense };