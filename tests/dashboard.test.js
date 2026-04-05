process.env.JWT_SECRET = 'test_secret';
process.env.NODE_ENV = 'test';

const request = require('supertest');
const app = require('../src/app');
const { connectTestDB, clearTestDB, closeTestDB } = require('./setup');

let adminToken, analystToken, viewerToken;

const registerAndLogin = async (role) => {
  const email = `${role}_dash@test.com`;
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
  analystToken = await registerAndLogin('analyst');
  viewerToken = await registerAndLogin('viewer');

  await request(app)
    .post('/api/transactions')
    .set('Authorization', `Bearer ${adminToken}`)
    .send({ amount: 10000, type: 'income', category: 'salary' });

  await request(app)
    .post('/api/transactions')
    .set('Authorization', `Bearer ${adminToken}`)
    .send({ amount: 2000, type: 'expense', category: 'rent' });
});

afterAll(async () => {
  await closeTestDB();
});

describe('GET /api/dashboard/summary', () => {
  it('analyst gets correct totals', async () => {
    const res = await request(app)
      .get('/api/dashboard/summary')
      .set('Authorization', `Bearer ${analystToken}`);

    expect(res.status).toBe(200);
    expect(res.body.data.totalIncome).toBe(10000);
    expect(res.body.data.totalExpenses).toBe(2000);
    expect(res.body.data.netBalance).toBe(8000);
  });

  it('viewer cannot access dashboard summary', async () => {
    const res = await request(app)
      .get('/api/dashboard/summary')
      .set('Authorization', `Bearer ${viewerToken}`);

    expect(res.status).toBe(403);
  });

  it('admin can access dashboard summary', async () => {
    const res = await request(app)
      .get('/api/dashboard/summary')
      .set('Authorization', `Bearer ${adminToken}`);

    expect(res.status).toBe(200);
    expect(res.body.data.categoryBreakdown).toBeDefined();
  });
});

describe('GET /api/dashboard/trends/monthly', () => {
  it('returns monthly trend data', async () => {
    const res = await request(app)
      .get('/api/dashboard/trends/monthly')
      .set('Authorization', `Bearer ${analystToken}`);

    expect(res.status).toBe(200);
    expect(res.body.data.trends).toHaveLength(12);
  });
});
