import { describe, it, expect, beforeAll } from 'vitest';
import request from 'supertest';
import { createApp } from '../src/app.js';
import { runSeed } from '../src/jobs/seed.js';

describe('Cryptographic Audit Chain Integrity', () => {
  const app = createApp();
  let authToken = '';

  beforeAll(async () => {
    await runSeed();

    const loginRes = await request(app)
      .post('/api/auth/login')
      .send({
        email: 'director.approval@aicte.gov.in',
        password: 'CaseLink2026!'
      });

    authToken = loginRes.body.data.accessToken;
  });

  it('Initial seeded audit chain should be verified as valid', async () => {
    const res = await request(app)
      .post('/api/audit/verify')
      .set('Authorization', `Bearer ${authToken}`);

    expect(res.status).toBe(200);
    expect(res.body.success).toBe(true);
    expect(res.body.data.valid).toBe(true);
    expect(res.body.data.totalEvents).toBeGreaterThan(0);
    expect(res.body.data.firstBrokenLink).toBeNull();
  });

  it('Tampering with an audit record should cause verify to detect broken link', async () => {
    // 1. Run tamper-test which alters the first event
    const tamperRes = await request(app)
      .post('/api/audit/tamper-test')
      .set('Authorization', `Bearer ${authToken}`);

    expect(tamperRes.status).toBe(200);

    // 2. Now verify again: verify MUST fail!
    const verifyRes = await request(app)
      .post('/api/audit/verify')
      .set('Authorization', `Bearer ${authToken}`);

    expect(verifyRes.status).toBe(200);
    expect(verifyRes.body.success).toBe(true);
    expect(verifyRes.body.data.valid).toBe(false);
    expect(verifyRes.body.data.firstBrokenLink).not.toBeNull();
    expect(verifyRes.body.data.firstBrokenLink.sequenceNumber).toBe(1);
  });
});
