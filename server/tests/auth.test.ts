import { describe, it, expect, beforeAll } from 'vitest';
import request from 'supertest';
import { createApp } from '../src/app.js';
import { runSeed } from '../src/jobs/seed.js';

describe('Auth & Scope Access Control', () => {
  const app = createApp();

  beforeAll(async () => {
    await runSeed();
  });

  it('Valid credentials should log in and set httpOnly cookies', async () => {
    const res = await request(app)
      .post('/api/auth/login')
      .send({
        email: 'director.approval@aicte.gov.in',
        password: 'CaseLink2026!'
      });

    expect(res.status).toBe(200);
    expect(res.body.success).toBe(true);
    expect(res.body.data.user.email).toBe('director.approval@aicte.gov.in');
    expect(res.body.data.accessToken).toBeDefined();

    const cookies = res.headers['set-cookie'];
    expect(cookies).toBeDefined();
    expect(cookies.some((c: string) => c.includes('refresh_token'))).toBe(true);
  });

  it('Invalid credentials should return 401 UNAUTHORIZED', async () => {
    const res = await request(app)
      .post('/api/auth/login')
      .send({
        email: 'director.approval@aicte.gov.in',
        password: 'WrongPassword!'
      });

    expect(res.status).toBe(401);
    expect(res.body.success).toBe(false);
    expect(res.body.error.code).toBe('INVALID_CREDENTIALS');
  });

  it('Protected route /api/auth/me should reject unauthenticated requests', async () => {
    const res = await request(app).get('/api/auth/me');

    expect(res.status).toBe(401);
    expect(res.body.success).toBe(false);
  });
});
