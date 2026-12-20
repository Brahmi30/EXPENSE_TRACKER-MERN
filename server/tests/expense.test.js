const mongoose = require('mongoose');
const request = require('supertest');
const { MongoMemoryServer } = require('mongodb-memory-server');
const app = require('../src/app');
const Expense = require('../src/models/Expense');

let mongod;
beforeAll(async () => {
  mongod = await MongoMemoryServer.create();
  await mongoose.connect(mongod.getUri());
});
afterAll(async () => {
  await mongoose.disconnect();
  await mongod.stop();
});
beforeEach(() => Expense.deleteMany({}));

const valid = { title: 'Lunch', amount: 12.5, category: 'Food', date: '2026-12-01' };

describe('POST /api/expenses', () => {
  it('creates an expense', async () => {
    const res = await request(app).post('/api/expenses').send(valid);
    expect(res.status).toBe(201);
    expect(res.body.title).toBe('Lunch');
    expect(await Expense.countDocuments()).toBe(1);
  });
  it('rejects non-positive amount', async () => {
    const res = await request(app).post('/api/expenses').send({ ...valid, amount: 0 });
    expect(res.status).toBe(400);
    expect(res.body.details[0]).toMatch(/greater than 0/);
  });
  it('rejects missing title and bad category', async () => {
    const res = await request(app).post('/api/expenses').send({ amount: 5, category: 'Nope' });
    expect(res.status).toBe(400);
    expect(res.body.details.length).toBe(2);
  });
  it('rejects malformed JSON', async () => {
    const res = await request(app).post('/api/expenses').set('Content-Type', 'application/json').send('{bad');
    expect(res.status).toBe(400);
  });
});

describe('GET /api/expenses', () => {
  beforeEach(() =>
    Expense.insertMany([
      valid,
      { title: 'Bus pass', amount: 30, category: 'Transport', date: '2026-12-05' },
      { title: 'Old dinner', amount: 20, category: 'Food', date: '2026-10-01' },
    ])
  );
  it('lists newest first', async () => {
    const res = await request(app).get('/api/expenses');
    expect(res.body.map((e) => e.title)).toEqual(['Bus pass', 'Lunch', 'Old dinner']);
  });
  it('filters by category, date range and search', async () => {
    expect((await request(app).get('/api/expenses?category=Food')).body).toHaveLength(2);
    expect((await request(app).get('/api/expenses?from=2026-12-01')).body).toHaveLength(2);
    expect((await request(app).get('/api/expenses?q=bus')).body).toHaveLength(1);
  });
  it('rejects invalid date filter', async () => {
    expect((await request(app).get('/api/expenses?from=abc')).status).toBe(400);
  });
});

describe('PUT/DELETE /api/expenses/:id', () => {
  it('updates and validates', async () => {
    const e = await Expense.create(valid);
    const ok = await request(app).put(`/api/expenses/${e._id}`).send({ amount: 99 });
    expect(ok.status).toBe(200);
    expect(ok.body.amount).toBe(99);
    const bad = await request(app).put(`/api/expenses/${e._id}`).send({ amount: -1 });
    expect(bad.status).toBe(400);
  });
  it('deletes, then 404s', async () => {
    const e = await Expense.create(valid);
    expect((await request(app).delete(`/api/expenses/${e._id}`)).status).toBe(200);
    expect((await request(app).delete(`/api/expenses/${e._id}`)).status).toBe(404);
  });
  it('rejects invalid ids', async () => {
    expect((await request(app).delete('/api/expenses/123')).status).toBe(400);
  });
});

describe('GET /api/expenses/summary', () => {
  it('aggregates totals by category', async () => {
    await Expense.insertMany([valid, { ...valid, amount: 7.5 }, { title: 'Bus', amount: 10, category: 'Transport' }]);
    const res = await request(app).get('/api/expenses/summary');
    expect(res.body.total).toBe(30);
    expect(res.body.count).toBe(3);
    expect(res.body.byCategory[0]).toEqual({ category: 'Food', total: 20, count: 2 });
  });
});

describe('unknown routes', () => {
  it('returns 404 JSON', async () => {
    const res = await request(app).get('/api/nothing');
    expect(res.status).toBe(404);
  });
});
