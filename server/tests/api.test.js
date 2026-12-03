import { describe, it, before, after } from 'node:test';
import assert from 'node:assert/strict';
import request from 'supertest';

process.env.NODE_ENV = 'test';
process.env.USE_MEMORY_DB = 'true';
process.env.JWT_SECRET = 'test_secret_key';

import app from '../src/app.js';
import { connectDB, disconnectDB } from '../src/config/db.js';
import { runSeed } from '../src/seed/seedData.js';

let studentToken = '';
let adminToken = '';
let firstProblemId = '';
let firstTestId = '';
let firstCompanyId = '';

describe('PrepCampus MERN API', () => {
  before(async () => {
    await connectDB();
    await runSeed({ reset: true });
  });

  after(async () => {
    await disconnectDB();
  });

  it('GET /api/health returns ok', async () => {
    const res = await request(app).get('/api/health');
    assert.equal(res.status, 200);
    assert.equal(res.body.status, 'ok');
  });

  it('POST /api/auth/register creates a new student and returns JWT', async () => {
    const res = await request(app).post('/api/auth/register').send({
      name: 'Priya Nair',
      email: 'priya@college.edu',
      password: 'password123',
      branch: 'IT',
      cgpa: 8.7,
    });
    assert.equal(res.status, 201);
    assert.ok(res.body.token);
    assert.equal(res.body.user.email, 'priya@college.edu');
    assert.equal(res.body.user.password, undefined);
  });

  it('POST /api/auth/login logs in seeded student and admin', async () => {
    const studentRes = await request(app).post('/api/auth/login').send({
      email: 'student@prepcampus.edu',
      password: 'password123',
    });
    assert.equal(studentRes.status, 200);
    studentToken = studentRes.body.token;
    assert.equal(studentRes.body.user.role, 'student');

    const adminRes = await request(app).post('/api/auth/login').send({
      email: 'admin@prepcampus.edu',
      password: 'password123',
    });
    assert.equal(adminRes.status, 200);
    adminToken = adminRes.body.token;
    assert.equal(adminRes.body.user.role, 'admin');
  });

  it('GET /api/auth/dashboard computes readiness metrics', async () => {
    const res = await request(app)
      .get('/api/auth/dashboard')
      .set('Authorization', `Bearer ${studentToken}`);

    assert.equal(res.status, 200);
    assert.equal(typeof res.body.readinessScore, 'number');
    assert.equal(res.body.dsaStats.total, 20);
    assert.equal(res.body.dsaStats.solved, 4);
  });

  it('GET /api/problems & PUT /api/problems/:id/progress updates DSA status and notes', async () => {
    const listRes = await request(app)
      .get('/api/problems')
      .set('Authorization', `Bearer ${studentToken}`);
    assert.equal(listRes.status, 200);
    assert.equal(listRes.body.problems.length, 20);
    firstProblemId = listRes.body.problems[2]._id;

    const updateRes = await request(app)
      .put(`/api/problems/${firstProblemId}/progress`)
      .set('Authorization', `Bearer ${studentToken}`)
      .send({
        status: 'Solved',
        notes: 'Sorted intervals and merged in O(n log n)',
        bookmarked: true,
      });

    assert.equal(updateRes.status, 200);
    assert.equal(updateRes.body.status, 'Solved');
    assert.equal(updateRes.body.bookmarked, true);
  });

  it('GET /api/tests/:id hides answers and POST /api/tests/:id/submit grades accurately', async () => {
    const listRes = await request(app)
      .get('/api/tests')
      .set('Authorization', `Bearer ${studentToken}`);
    assert.equal(listRes.status, 200);
    firstTestId = listRes.body.tests[0]._id;

    const detailRes = await request(app)
      .get(`/api/tests/${firstTestId}`)
      .set('Authorization', `Bearer ${studentToken}`);
    assert.equal(detailRes.status, 200);
    assert.equal(detailRes.body.test.questions[0].correctIndex, undefined);

    const submitRes = await request(app)
      .post(`/api/tests/${firstTestId}/submit`)
      .set('Authorization', `Bearer ${studentToken}`)
      .send({
        answers: [1, 1, 2, 1, 1],
        timeTakenSeconds: 240,
      });

    assert.equal(submitRes.status, 201);
    assert.equal(submitRes.body.score, 5);
    assert.equal(submitRes.body.accuracy, 100);
    assert.equal(submitRes.body.review.length, 5);
  });

  it('GET /api/companies computes eligibility and tracks drive applications', async () => {
    const res = await request(app)
      .get('/api/companies')
      .set('Authorization', `Bearer ${studentToken}`);
    assert.equal(res.status, 200);
    assert.equal(res.body.companies.length, 5);
    firstCompanyId = res.body.companies[1]._id;

    const trackRes = await request(app)
      .put(`/api/companies/${firstCompanyId}/track`)
      .set('Authorization', `Bearer ${studentToken}`)
      .send({ status: 'Applied' });

    assert.equal(trackRes.status, 200);
    assert.equal(trackRes.body.applicationStatus, 'Applied');
  });

  it('POST /api/experiences, upvote, and comment work end-to-end', async () => {
    const createRes = await request(app)
      .post('/api/experiences')
      .set('Authorization', `Bearer ${studentToken}`)
      .send({
        companyName: 'Flipkart',
        role: 'SDE-1',
        verdict: 'Selected',
        difficulty: 'Medium',
        roundsSummary: 'Machine coding round + 2 DSA interviews.',
        questionsAsked: ['Design Splitwise', 'Course Schedule'],
        preparationTips: 'Practice clean OOP design.',
      });

    assert.equal(createRes.status, 201);
    const expId = createRes.body.experience._id;

    const upvoteRes = await request(app)
      .put(`/api/experiences/${expId}/upvote`)
      .set('Authorization', `Bearer ${studentToken}`);
    assert.equal(upvoteRes.status, 200);
    assert.equal(upvoteRes.body.upvoteCount, 1);

    const commentRes = await request(app)
      .post(`/api/experiences/${expId}/comments`)
      .set('Authorization', `Bearer ${adminToken}`)
      .send({ text: 'Helpful post for upcoming campus drive!' });
    assert.equal(commentRes.status, 201);
    assert.equal(commentRes.body.comments.length, 1);
  });

  it('Enforces admin-only routes', async () => {
    const studentTry = await request(app)
      .post('/api/companies')
      .set('Authorization', `Bearer ${studentToken}`)
      .send({ name: 'TestCorp', role: 'SDE', ctc: '10 LPA', driveDate: '2027-02-01' });
    assert.equal(studentTry.status, 403);

    const adminTry = await request(app)
      .post('/api/companies')
      .set('Authorization', `Bearer ${adminToken}`)
      .send({ name: 'Atlassian', role: 'SDE-1', ctc: '45 LPA', driveDate: '2027-02-01' });
    assert.equal(adminTry.status, 201);
  });
});
