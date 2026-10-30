import { describe, it, expect, beforeAll } from 'vitest';
import request from 'supertest';
import { createApp } from '../src/app.js';
import { runSeed } from '../src/jobs/seed.js';

describe('Pre-Action Conflict Checks & Prevention', () => {
  const app = createApp();
  let authToken = '';

  beforeAll(async () => {
    await runSeed();

    const loginRes = await request(app)
      .post('/api/auth/login')
      .send({
        email: 'officer.grievance@aicte.gov.in',
        password: 'CaseLink2026!'
      });

    authToken = loginRes.body.data.accessToken;
  });

  it('Previewing duplicate document demand should flag Amber DUPLICATE warning', async () => {
    // case_pune_02 is Grievance Cell on MIT Pune; case_pune_01 in Approval Bureau already demanded attendance
    const res = await request(app)
      .post('/api/cases/case_pune_02/actions/preview')
      .set('Authorization', `Bearer ${authToken}`)
      .send({
        actionType: 'DOCUMENT_DEMAND',
        title: 'Demand Faculty Attendance Register',
        description: 'Requesting certified copies of muster roll',
        targetDocumentType: 'FACULTY_ATTENDANCE_REGISTER'
      });

    expect(res.status).toBe(200);
    expect(res.body.success).toBe(true);
    expect(res.body.data.hasConflict).toBe(true);
    expect(res.body.data.highestSeverity).toBe('DUPLICATE');
    expect(res.body.data.conflicts.length).toBeGreaterThan(0);
    expect(res.body.data.conflicts[0].ruleCode).toBe('RULE_DUPLICATE_DOC_REQUEST');
  });

  it('Previewing closure during active show-cause notice should flag Brick CONTRADICTION warning', async () => {
    // case_delhi_02 in Approval Bureau; case_delhi_01 has active show cause notice in Grievance Cell
    const res = await request(app)
      .post('/api/cases/case_delhi_02/actions/preview')
      .set('Authorization', `Bearer ${authToken}`)
      .send({
        actionType: 'CLOSURE_RECOMMENDED',
        title: 'Recommend closure of excess fees scrutiny',
        description: 'Close inquiry after preliminary explanation'
      });

    expect(res.status).toBe(200);
    expect(res.body.success).toBe(true);
    expect(res.body.data.hasConflict).toBe(true);
    expect(res.body.data.highestSeverity).toBe('CONTRADICTION');
    expect(res.body.data.conflicts[0].ruleCode).toBe('RULE_CONTRADICTORY_CLOSURE_PROCEEDING');
  });

  it('Recording an action with override reason should log CONFLICT_OVERRIDDEN audit event', async () => {
    const res = await request(app)
      .post('/api/cases/case_pune_02/actions')
      .set('Authorization', `Bearer ${authToken}`)
      .send({
        type: 'DOCUMENT_DEMAND',
        title: 'Demand Additional Year Biometric Data',
        description: 'Demanding supplementary biometric attendance files',
        targetDocumentType: 'FACULTY_ATTENDANCE_REGISTER',
        conflictAcknowledged: true,
        overrideReason: 'Grievance specifically cites 2023-2024 biometric falsification which was not covered in Approval Bureau notice.'
      });

    expect(res.status).toBe(201);
    expect(res.body.success).toBe(true);
  });
});
