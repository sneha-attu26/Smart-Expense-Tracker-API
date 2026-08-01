const express = require('express');
const expenseRoutes = require('./expenseRoutes');
const authRoutes = require('./authRoutes');

const router = express.Router();

router.use('/auth', authRoutes);
router.use('/expenses', expenseRoutes);

module.exports = router;