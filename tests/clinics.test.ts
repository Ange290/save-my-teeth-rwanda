import request from 'supertest';
import app from '../src/app';
import prisma from '../src/config/prisma';

async function getToken(role: 'PATIENT' | 'CLINIC' | 'ADMIN', suffix = '') {
  const email = `${role.toLowerCase()}${suffix}_${Date.now()}@clinictest.com`;
  await request(app).post('/api/v1/auth/register').send({ fullName: `Test ${role}`, email, password: 'password123', role: role === 'ADMIN' ? 'PATIENT' : role });
  if (role === 'ADMIN') {
    // Set role to ADMIN directly
    await prisma.user.update({ where: { email }, data: { role: 'ADMIN' } });
  }
  const res = await request(app).post('/api/v1/auth/login').send({ email, password: 'password123' });
  return res.body.data.token as string;
}

let clinicToken: string;
let patientToken: string;
let adminToken: string;
let clinicId: string;

beforeAll(async () => {
  await prisma.clinic.deleteMany({ where: { name: { contains: 'Test Clinic' } } }).catch(() => {});
  clinicToken = await getToken('CLINIC');
  patientToken = await getToken('PATIENT');
  adminToken = await getToken('ADMIN');
});

afterAll(async () => {
  await prisma.user.deleteMany({ where: { email: { contains: '@clinictest.com' } } }).catch(() => {});
  await prisma.$disconnect();
});

describe('GET /api/v1/clinics', () => {
  it('should return 200 for public access', async () => {
    const res = await request(app).get('/api/v1/clinics');
    expect(res.status).toBe(200);
    expect(Array.isArray(res.body.data)).toBe(true);
  });
});

describe('POST /api/v1/clinics', () => {
  it('should return 401 without auth', async () => {
    const res = await request(app).post('/api/v1/clinics').send({ name: 'Test Clinic', address: '123 St', district: 'Kigali' });
    expect(res.status).toBe(401);
  });

  it('should return 403 for PATIENT role', async () => {
    const res = await request(app).post('/api/v1/clinics').set('Authorization', `Bearer ${patientToken}`).send({ name: 'Test Clinic', address: '123 St', district: 'Kigali' });
    expect(res.status).toBe(403);
  });

  it('should return 201 for CLINIC role', async () => {
    const res = await request(app).post('/api/v1/clinics').set('Authorization', `Bearer ${clinicToken}`).send({ name: 'Test Clinic Auto', address: '123 Main St', district: 'Kigali' });
    expect(res.status).toBe(201);
    clinicId = res.body.data.id;
  });
});

describe('PATCH /api/v1/clinics/:id', () => {
  it('should return 403 for non-owner', async () => {
    if (!clinicId) return;
    const otherToken = await getToken('CLINIC', 'other');
    const res = await request(app).patch(`/api/v1/clinics/${clinicId}`).set('Authorization', `Bearer ${otherToken}`).send({ name: 'Changed Name' });
    expect(res.status).toBe(403);
  });
});

describe('DELETE /api/v1/clinics/:id', () => {
  it('should return 403 for non-admin', async () => {
    if (!clinicId) return;
    const res = await request(app).delete(`/api/v1/clinics/${clinicId}`).set('Authorization', `Bearer ${clinicToken}`);
    expect(res.status).toBe(403);
  });
});
