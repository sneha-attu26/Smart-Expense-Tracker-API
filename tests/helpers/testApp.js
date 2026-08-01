const fs = require('fs');
const path = require('path');
const app = require('../../src/app');

const files = ['expenses.json', 'users.json', 'audit-log.json'];
const dataTestDir = path.join(__dirname, '..', '..', 'data-test');

function resetTestData() {
  files.forEach((file) => {
    fs.writeFileSync(path.join(dataTestDir, file), '[]');
  });
}

module.exports = { app, resetTestData };