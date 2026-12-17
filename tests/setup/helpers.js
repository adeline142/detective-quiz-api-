const request = require('supertest');
const app = require('../../src/app');

const DEMO_PASSWORD = 'Passw0rd!demo';

async function bearer(schoolId) {
  const res = await request(app).post('/api/v1/auth/login').send({ school_id: schoolId, password: DEMO_PASSWORD });
  if (res.status !== 200) throw new Error(`login of ${schoolId} answered ${res.status}`);
  return `Bearer ${res.body.token}`;
}

module.exports = { app, request, bearer };
