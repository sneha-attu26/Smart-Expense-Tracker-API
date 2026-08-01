const request = require('supertest');
const { app } = require('./testApp');

let counter = 0;

async function registerUser() {
  counter += 1;
  const email = `test-user-${Date.now()}-${counter}@example.com`;
  const password = 'password123';

  const res = await request(app)
    .post('/api/v1/auth/register')
    .send({ email, password });

  const token = res.body.data.token;

  const payload = JSON.parse(Buffer.from(token.split('.')[1], 'base64').toString());

  return { token, userId: payload.id, email };
}

module.exports = { registerUser };