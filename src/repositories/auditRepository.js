const { readData, writeData } = require('../utils/fileStore');
const { auditLogFilePath } = require('../config');

async function append(entry) {
  const entries = await readData(auditLogFilePath);
  entries.push(entry);
  await writeData(auditLogFilePath, entries);
  return entry;
}

module.exports = { append };