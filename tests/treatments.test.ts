import request from 'supertest';
import app from '../src/app';
import prisma from '../src/config/prisma';

async function getAdminToken() {
  const email = `admin_${Date.now()}@treattest.com`;
  await request(app).post('/api/v1/auth/register').send({ fullName: 'Admin User', email, password: 'password123', role: 'PATIENT' });
  await prisma.user.update({ where: { email }, data: { role: 'ADMIN' } });
  const res = await request(app).post('/api/v1/auth/login').send({ email, password: 'password123' });
  return res.body.data.token as string;
}

async function getPatientToken() {
  const email = `patient_${Date.now()}@treattest.com`;
  await request(app).post('/api/v1/auth/register').send({ fullName: 'Patient User', email, password: 'password123', role: 'PATIENT' });
  const res = await request(app).post('/api/v1/auth/login').send({ email, password: 'password123' });
  return res.body.data.token as string;
}

let adminToken: string;
let patientToken: string;
let treatmentId: string;

beforeAll(async () => {
  adminToken = await getAdminToken();
  patientToken = await getPatientToken();
});

afterAll(async () => {
  await prisma.user.deleteMany({ where: { email: { contains: '@treattest.com' } } }).catch(() => {});
  await prisma.treatment.deleteMany({ where: { name: { contains: 'Test Treatment' } } }).catch(() => {});
  await prisma.$disconnect();
});

describe('GET /api/v1/treatments', () => {
  it('should return only published treatments → 200', async () => {
    const res = await request(app).get('/api/v1/treatments');
    expect(res.status).toBe(200);
    expect(Array.isArray(res.body.data)).toBe(true);
    res.body.data.forEach((t: { published: boolean }) => expect(t.published).toBe(true));
  });
});

describe('POST /api/v1/treatments', () => {
  it('should return 403 for non-admin', async () => {
    const res = await request(app).post('/api/v1/treatments').set('Authorization', `Bearer ${patientToken}`)
      .send({ name: 'Test Treatment X', description: 'A dental treatment' });
    expect(res.status).toBe(403);
  });

  it('should return 201 for admin', async () => {
    const res = await request(app).post('/api/v1/treatments').set('Authorization', `Bearer ${adminToken}`)
      .send({ name: `Test Treatment ${Date.now()}`, description: 'A dental treatment' });
    expect(res.status).toBe(201);
    treatmentId = res.body.data.id;
  });
});

describe('PATCH /api/v1/treatments/:id', () => {
  it('should return 200 for admin', async () => {
    if (!treatmentId) return;
    const res = await request(app).patch(`/api/v1/treatments/${treatmentId}`).set('Authorization', `Bearer ${adminToken}`)
      .send({ published: true });
    expect(res.status).toBe(200);
  });
});
