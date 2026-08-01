const express = require('express');
const controller = require('../controllers/expenseController');
const validate = require('../middleware/validate');
const authenticate = require('../middleware/authenticate');
const {
  createExpenseSchema,
  listExpensesQuerySchema,
} = require('../validators/expenseValidator');

const router = express.Router();

router.use(authenticate);

router.get('/totals', controller.getTotals);

router.get(
  '/',
  validate(listExpensesQuerySchema, 'query'),
  controller.listExpenses
);

router.post(
  '/',
  validate(createExpenseSchema),
  controller.createExpense
);

router.delete('/:id', controller.deleteExpense);

module.exports = router;