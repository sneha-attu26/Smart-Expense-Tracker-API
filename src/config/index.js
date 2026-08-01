const path = require('path');

const isTest = process.env.NODE_ENV === 'test';
const dataDir = isTest ? 'data-test' : 'data';

module.exports = {
  port: process.env.PORT || 3000,
  dataFilePath: path.join(__dirname, '..', '..', dataDir, 'expenses.json'),
  usersFilePath: path.join(__dirname, '..', '..', dataDir, 'users.json'),
  auditLogFilePath: path.join(__dirname, '..', '..', dataDir, 'audit-log.json'),
  jwtSecret: process.env.JWT_SECRET,
  jwtExpiresIn: process.env.JWT_EXPIRES_IN || '1h',
};