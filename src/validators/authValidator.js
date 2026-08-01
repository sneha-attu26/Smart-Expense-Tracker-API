const { z } = require('zod');

const registerSchema = z.object({
  email: z.string().trim().email('valid email is required'),
  password: z.string().min(8, 'password must be at least 8 characters'),
});

const loginSchema = z.object({
  email: z.string().trim().email('valid email is required'),
  password: z.string().min(1, 'password is required'),
});

module.exports = { registerSchema, loginSchema };