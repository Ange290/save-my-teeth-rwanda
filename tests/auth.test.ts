import request from 'supertest';
import app from '../src/app';
import prisma from '../src/config/prisma';

const testUser = {
  fullName: 'Test Patient',
  email: `patient_${Date.now()}@test.com`,
  password: 'password123',
  role: 'PATIENT' as const,
};

let authToken: string;

beforeAll(async () => {
  // Clean up test user if exists
  await prisma.user.deleteMany({ where: { email: { contains: '@test.com' } } }).catch(() => {});
});

afterAll(async () => {
  await prisma.user.deleteMany({ where: { email: { contains: '@test.com' } } }).catch(() => {});
  await prisma.$disconnect();
});

describe('POST /api/v1/auth/register', () => {
  it('should register with valid data → 201', async () => {
    const res = await request(app).post('/api/v1/auth/register').send(testUser);
    expect(res.status).toBe(201);
    expect(res.body.success).toBe(true);
    expect(res.body.data).not.toHaveProperty('passwordHash');
  });

  it('should reject duplicate email → 409', async () => {
    const res = await request(app).post('/api/v1/auth/register').send(testUser);
    expect(res.status).toBe(409);
  });

  it('should reject ADMIN role → 400', async () => {
    const res = await request(app).post('/api/v1/auth/register').send({ ...testUser, email: 'admin2@test.com', role: 'ADMIN' });
    expect(res.status).toBe(400);
  });
});

describe('POST /api/v1/auth/login', () => {
  it('should login with correct credentials → 200 + token', async () => {
    const res = await request(app).post('/api/v1/auth/login').send({ email: testUser.email, password: testUser.password });
    expect(res.status).toBe(200);
    expect(res.body.data.token).toBeDefined();
    authToken = res.body.data.token;
  });

  it('should reject wrong password → 401', async () => {
    const res = await request(app).post('/api/v1/auth/login').send({ email: testUser.email, password: 'wrongpassword' });
    expect(res.status).toBe(401);
  });
});

describe('GET /api/v1/auth/me', () => {
  it('should reject without token → 401', async () => {
    const res = await request(app).get('/api/v1/auth/me');
    expect(res.status).toBe(401);
  });

  it('should return user with valid token → 200', async () => {
    const res = await request(app).get('/api/v1/auth/me').set('Authorization', `Bearer ${authToken}`);
    expect(res.status).toBe(200);
    expect(res.body.data).not.toHaveProperty('passwordHash');
  });
});
