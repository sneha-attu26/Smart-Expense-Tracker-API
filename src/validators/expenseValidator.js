const { z } = require('zod');

const dateStringSchema = z
  .string()
  .regex(/^\d{4}-\d{2}-\d{2}$/, 'date must be in YYYY-MM-DD format')
  .refine((val) => !Number.isNaN(Date.parse(val)), 'date must be a valid calendar date');

const createExpenseSchema = z.object({
  title: z.string().trim().min(1, 'title is required').max(200),
  category: z.string().trim().min(1, 'category is required').max(50),
  date: dateStringSchema,
  amount: z
    .number({ invalid_type_error: 'amount must be a number' })
    .positive('amount must be greater than 0'),
  idempotencyKey: z.string().trim().min(1).optional(),
});

const listExpensesQuerySchema = z.object({
  category: z.string().trim().min(1).optional(),
  page: z.coerce.number().int().positive().optional().default(1),
  limit: z.coerce.number().int().positive().max(100).optional().default(10),
  sortBy: z.enum(['createdAt', 'amount']).optional().default('createdAt'),
  sortOrder: z.enum(['asc', 'desc']).optional().default('desc'),
});

module.exports = { createExpenseSchema, listExpensesQuerySchema };