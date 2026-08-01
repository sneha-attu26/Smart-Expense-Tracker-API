const request = require('supertest');
const { app, resetTestData } = require('../helpers/testApp');
const { registerUser } = require('../helpers/authHelper');

describe('Expenses API', () => {
  let token;

  beforeEach(async () => {
    resetTestData();
    const user = await registerUser();
    token = user.token;
  });

  describe('POST /api/v1/expenses', () => {
    it('creates an expense and returns 201 with correct shape', async () => {
      const res = await request(app)
        .post('/api/v1/expenses')
        .set('Authorization', `Bearer ${token}`)
        .send({ title: 'Coffee', category: 'Food', date: '2026-07-15', amount: 4.5 });

      expect(res.status).toBe(201);
      expect(res.body.data).toMatchObject({
        title: 'Coffee',
        category: 'Food',
        date: '2026-07-15',
        amount: 4.5,
      });
      expect(res.body.data.id).toBeDefined();
      expect(res.body.data.amountInCents).toBeUndefined(); // internal repr hidden
    });

    it('rejects a request missing required fields', async () => {
      const res = await request(app)
        .post('/api/v1/expenses')
        .set('Authorization', `Bearer ${token}`)
        .send({ title: 'Coffee' }); // missing category, date, amount

      expect(res.status).toBe(400);
      expect(res.body.error.code).toBe('VALIDATION_ERROR');
    });

    it('rejects requests with no auth token', async () => {
      const res = await request(app)
        .post('/api/v1/expenses')
        .send({ title: 'Coffee', category: 'Food', date: '2026-07-15', amount: 4.5 });

      expect(res.status).toBe(401);
    });
  });

  describe('GET /api/v1/expenses', () => {
    it('returns all expenses for the authenticated user', async () => {
      await request(app)
        .post('/api/v1/expenses')
        .set('Authorization', `Bearer ${token}`)
        .send({ title: 'Coffee', category: 'Food', date: '2026-07-15', amount: 4.5 });

      await request(app)
        .post('/api/v1/expenses')
        .set('Authorization', `Bearer ${token}`)
        .send({ title: 'Taxi', category: 'Transport', date: '2026-07-16', amount: 12 });

      const res = await request(app)
        .get('/api/v1/expenses')
        .set('Authorization', `Bearer ${token}`);

      expect(res.status).toBe(200);
      expect(res.body.data).toHaveLength(2);
      expect(res.body.pagination.total).toBe(2);
    });
  });

  describe('GET /api/v1/expenses?category=', () => {
    it('filters expenses by category', async () => {
      await request(app)
        .post('/api/v1/expenses')
        .set('Authorization', `Bearer ${token}`)
        .send({ title: 'Coffee', category: 'Food', date: '2026-07-15', amount: 4.5 });

      await request(app)
        .post('/api/v1/expenses')
        .set('Authorization', `Bearer ${token}`)
        .send({ title: 'Taxi', category: 'Transport', date: '2026-07-16', amount: 12 });

      const res = await request(app)
        .get('/api/v1/expenses')
        .query({ category: 'Food' })
        .set('Authorization', `Bearer ${token}`);

      expect(res.status).toBe(200);
      expect(res.body.data).toHaveLength(1);
      expect(res.body.data[0].category).toBe('Food');
    });
  });

  describe('GET /api/v1/expenses/totals', () => {
    it('calculates overall and per-category totals correctly', async () => {
      await request(app)
        .post('/api/v1/expenses')
        .set('Authorization', `Bearer ${token}`)
        .send({ title: 'Coffee', category: 'Food', date: '2026-07-15', amount: 4.5 });

      await request(app)
        .post('/api/v1/expenses')
        .set('Authorization', `Bearer ${token}`)
        .send({ title: 'Lunch', category: 'Food', date: '2026-07-15', amount: 10.5 });

      await request(app)
        .post('/api/v1/expenses')
        .set('Authorization', `Bearer ${token}`)
        .send({ title: 'Taxi', category: 'Transport', date: '2026-07-16', amount: 12 });

      const res = await request(app)
        .get('/api/v1/expenses/totals')
        .set('Authorization', `Bearer ${token}`);

      expect(res.status).toBe(200);
      expect(res.body.data.overall).toBe(27);
      expect(res.body.data.byCategory).toEqual({
        Food: 15,
        Transport: 12,
      });
    });
  });
});