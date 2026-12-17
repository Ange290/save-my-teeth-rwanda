import request from 'supertest';
import app from '../src/app';
import prisma from '../src/config/prisma';

async function register(role: 'PATIENT' | 'DENTIST', suffix = '') {
  const email = `${role.toLowerCase()}${suffix}_${Date.now()}@soptest.com`;
  await request(app).post('/api/v1/auth/register').send({ fullName: `${role} User`, email, password: 'password123', role });
  const res = await request(app).post('/api/v1/auth/login').send({ email, password: 'password123' });
  return { token: res.body.data.token as string, userId: res.body.data.user.id as string };
}

let patient1: { token: string; userId: string };
let patient2: { token: string; userId: string };
let dentistUser: { token: string; userId: string };
let dentistId: string;
let requestId: string;

beforeAll(async () => {
  patient1 = await register('PATIENT', '1');
  patient2 = await register('PATIENT', '2');
  dentistUser = await register('DENTIST');
  // Create dentist profile
  const dentistRes = await request(app).post('/api/v1/dentists').set('Authorization', `Bearer ${dentistUser.token}`)
    .send({ licenseNumber: `LIC${Date.now()}`, specialization: 'General Dentistry' });
  dentistId = dentistRes.body.data.id;
  // Verify dentist directly in DB
  await prisma.dentist.update({ where: { id: dentistId }, data: { verificationStatus: 'VERIFIED' } });
});

afterAll(async () => {
  await prisma.user.deleteMany({ where: { email: { contains: '@soptest.com' } } }).catch(() => {});
  await prisma.$disconnect();
});

describe('POST /api/v1/second-opinions', () => {
  it('should create request as patient → 201', async () => {
    const res = await request(app).post('/api/v1/second-opinions').set('Authorization', `Bearer ${patient1.token}`)
      .send({
        dentistId,
        description: 'I need a second opinion on my recent dental procedure.',
        previousRecommendation: 'Root canal treatment was recommended.',
      });
    expect(res.status).toBe(201);
    requestId = res.body.data.id;
  });
});

describe('GET /api/v1/second-opinions/my-requests', () => {
  it('should return only own requests as patient', async () => {
    const res = await request(app).get('/api/v1/second-opinions/my-requests').set('Authorization', `Bearer ${patient1.token}`);
    expect(res.status).toBe(200);
    expect(Array.isArray(res.body.data)).toBe(true);
    res.body.data.forEach((r: { patientId: string }) => expect(r.patientId).toBe(patient1.userId));
  });
});

describe('GET /api/v1/second-opinions/:id', () => {
  it('should return 403 for different patient', async () => {
    if (!requestId) return;
    const res = await request(app).get(`/api/v1/second-opinions/${requestId}`).set('Authorization', `Bearer ${patient2.token}`);
    expect(res.status).toBe(403);
  });
});

describe('POST /api/v1/second-opinions/:id/response', () => {
  it('should allow assigned dentist to respond → 200', async () => {
    if (!requestId) return;
    const res = await request(app).post(`/api/v1/second-opinions/${requestId}/response`).set('Authorization', `Bearer ${dentistUser.token}`)
      .send({ dentistResponse: 'Based on my review of your case, I recommend a less invasive procedure first.' });
    expect(res.status).toBe(200);
  });
});
