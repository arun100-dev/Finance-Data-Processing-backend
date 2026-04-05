process.env.JWT_SECRET = 'test_secret';
process.env.NODE_ENV = 'test';

const request = require('supertest');
const app = require('../src/app');
const { connectTestDB, clearTestDB, closeTestDB } = require('./setup');

let adminToken, viewerToken;

const registerAndLogin = async (role) => {
  const email = `${role}@test.com`;
  await request(app).post('/api/auth/register').send({
    name: `Test ${role}`,
    email,
    password: 'password123',
    role,
  });
  const res = await request(app).post('/api/auth/login').send({ email, password: 'password123' });
  return res.body.data.token;
};

beforeAll(async () => {
  await connectTestDB();
});

beforeEach(async () => {
  await clearTestDB();
  adminToken = await registerAndLogin('admin');
  viewerToken = await registerAndLogin('viewer');
});

afterAll(async () => {
  await closeTestDB();
});

describe('POST /api/transactions', () => {
  it('admin can create a transaction', async () => {
    const res = await request(app)
      .post('/api/transactions')
      .set('Authorization', `Bearer ${adminToken}`)
      .send({ amount: 5000, type: 'income', category: 'salary', notes: 'Monthly pay' });

    expect(res.status).toBe(201);
    expect(res.body.data.transaction.amount).toBe(5000);
  });

  it('viewer cannot create a transaction', async () => {
    const res = await request(app)
      .post('/api/transactions')
      .set('Authorization', `Bearer ${viewerToken}`)
      .send({ amount: 100, type: 'expense', category: 'groceries' });

    expect(res.status).toBe(403);
  });

  it('rejects invalid amount', async () => {
    const res = await request(app)
      .post('/api/transactions')
      .set('Authorization', `Bearer ${adminToken}`)
      .send({ amount: -100, type: 'income', category: 'salary' });

    expect(res.status).toBe(422);
  });
});

describe('GET /api/transactions', () => {
  beforeEach(async () => {
    await request(app)
      .post('/api/transactions')
      .set('Authorization', `Bearer ${adminToken}`)
      .send({ amount: 3000, type: 'income', category: 'freelance' });

    await request(app)
      .post('/api/transactions')
      .set('Authorization', `Bearer ${adminToken}`)
      .send({ amount: 500, type: 'expense', category: 'groceries' });
  });

  it('viewer can list transactions', async () => {
    const res = await request(app)
      .get('/api/transactions')
      .set('Authorization', `Bearer ${viewerToken}`);

    expect(res.status).toBe(200);
    expect(res.body.data.transactions.length).toBe(2);
  });

  it('supports filtering by type', async () => {
    const res = await request(app)
      .get('/api/transactions?type=income')
      .set('Authorization', `Bearer ${viewerToken}`);

    expect(res.status).toBe(200);
    expect(res.body.data.transactions.every((t) => t.type === 'income')).toBe(true);
  });

  it('supports pagination', async () => {
    const res = await request(app)
      .get('/api/transactions?page=1&limit=1')
      .set('Authorization', `Bearer ${viewerToken}`);

    expect(res.status).toBe(200);
    expect(res.body.data.transactions.length).toBe(1);
    expect(res.body.data.pagination.total).toBe(2);
  });
});

describe('DELETE /api/transactions/:id (soft delete)', () => {
  it('admin can soft delete and record is not visible after', async () => {
    const createRes = await request(app)
      .post('/api/transactions')
      .set('Authorization', `Bearer ${adminToken}`)
      .send({ amount: 200, type: 'expense', category: 'transport' });

    const id = createRes.body.data.transaction._id;

    await request(app)
      .delete(`/api/transactions/${id}`)
      .set('Authorization', `Bearer ${adminToken}`);

    const listRes = await request(app)
      .get('/api/transactions')
      .set('Authorization', `Bearer ${viewerToken}`);

    const ids = listRes.body.data.transactions.map((t) => t._id);
    expect(ids).not.toContain(id);
  });

  it('admin can restore a soft-deleted transaction', async () => {
    const createRes = await request(app)
      .post('/api/transactions')
      .set('Authorization', `Bearer ${adminToken}`)
      .send({ amount: 200, type: 'expense', category: 'transport' });

    const id = createRes.body.data.transaction._id;

    await request(app)
      .delete(`/api/transactions/${id}`)
      .set('Authorization', `Bearer ${adminToken}`);

    const restoreRes = await request(app)
      .patch(`/api/transactions/${id}/restore`)
      .set('Authorization', `Bearer ${adminToken}`);

    expect(restoreRes.status).toBe(200);
  });
});
