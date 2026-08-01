const { v4: uuidv4 } = require('uuid');
const auditRepository = require('../repositories/auditRepository');

async function record({ action, userId, resourceType, resourceId }) {
  const entry = {
    id: uuidv4(),
    action,        // e.g. 'EXPENSE_CREATED', 'EXPENSE_DELETED'
    userId,
    resourceType,  // e.g. 'expense'
    resourceId,
    timestamp: new Date().toISOString(),
  };

  await auditRepository.append(entry);
}

module.exports = { record };