import express from 'express';
import User from '../models/User.js';
import Problem from '../models/Problem.js';
import TestAttempt from '../models/TestAttempt.js';
import Company from '../models/Company.js';
import InterviewExperience from '../models/InterviewExperience.js';
import { protect, requireAdmin, signToken } from '../middleware/auth.js';
import { sanitizeUser, updateActivityStreak } from '../utils/userHelpers.js';

const router = express.Router();

// POST /api/auth/register
router.post('/register', async (req, res, next) => {
  try {
    const { name, email, password, college, branch, graduationYear, cgpa } = req.body;
    if (!name || !email || !password) {
      return res.status(400).json({ message: 'Name, email, and password are required' });
    }
    if (String(password).length < 6) {
      return res.status(400).json({ message: 'Password must be at least 6 characters' });
    }

    const existing = await User.findOne({ email: String(email).toLowerCase().trim() });
    if (existing) {
      return res.status(409).json({ message: 'An account with this email already exists' });
    }

    const user = await User.create({
      name,
      email,
      password,
      role: 'student',
      college: college || 'State Institute of Technology',
      branch: branch || 'CSE',
      graduationYear: graduationYear ? Number(graduationYear) : 2027,
      cgpa: cgpa !== undefined ? Number(cgpa) : 8.0,
    });

    const token = signToken(user);
    res.status(201).json({ token, user: sanitizeUser(user) });
  } catch (err) {
    next(err);
  }
});

// POST /api/auth/login
router.post('/login', async (req, res, next) => {
  try {
    const { email, password } = req.body;
    if (!email || !password) {
      return res.status(400).json({ message: 'Email and password are required' });
    }

    const user = await User.findOne({ email: String(email).toLowerCase().trim() }).select('+password');
    if (!user || !(await user.comparePassword(password))) {
      return res.status(401).json({ message: 'Invalid email or password' });
    }

    updateActivityStreak(user);
    await user.save();

    const token = signToken(user);
    res.json({ token, user: sanitizeUser(user) });
  } catch (err) {
    next(err);
  }
});

// GET /api/auth/me
router.get('/me', protect, (req, res) => {
  res.json({ user: sanitizeUser(req.user) });
});

// PUT /api/auth/profile
router.put('/profile', protect, async (req, res, next) => {
  try {
    const allowedFields = [
      'name',
      'college',
      'branch',
      'graduationYear',
      'cgpa',
      'targetCompanies',
      'skills',
      'resumeUrl',
      'bio',
    ];
    for (const field of allowedFields) {
      if (req.body[field] !== undefined) {
        req.user[field] = req.body[field];
      }
    }
    await req.user.save();
    res.json({ user: sanitizeUser(req.user) });
  } catch (err) {
    next(err);
  }
});

// PUT /api/auth/hr-prep
router.put('/hr-prep', protect, async (req, res, next) => {
  try {
    const { questionId, question, draftAnswer, practiced } = req.body;
    if (!questionId || !question) {
      return res.status(400).json({ message: 'questionId and question are required' });
    }

    const idx = req.user.hrResponses.findIndex((r) => r.questionId === questionId);
    if (idx >= 0) {
      if (draftAnswer !== undefined) req.user.hrResponses[idx].draftAnswer = draftAnswer;
      if (practiced !== undefined) req.user.hrResponses[idx].practiced = practiced;
      req.user.hrResponses[idx].updatedAt = new Date();
    } else {
      req.user.hrResponses.push({
        questionId,
        question,
        draftAnswer: draftAnswer || '',
        practiced: Boolean(practiced),
      });
    }

    updateActivityStreak(req.user);
    await req.user.save();
    res.json({ hrResponses: req.user.hrResponses });
  } catch (err) {
    next(err);
  }
});

// GET /api/auth/dashboard
router.get('/dashboard', protect, async (req, res, next) => {
  try {
    const [totalProblems, problems, attempts, companies, experiencesCount] = await Promise.all([
      Problem.countDocuments(),
      Problem.find({}, 'topic difficulty').lean(),
      TestAttempt.find({ user: req.user._id })
        .populate('mockTest', 'title category')
        .sort({ createdAt: -1 })
        .limit(8)
        .lean(),
      Company.find({ status: { $ne: 'Closed' } }).sort({ driveDate: 1 }).limit(5).lean(),
      InterviewExperience.countDocuments(),
    ]);

    const progressMap = new Map(
      req.user.dsaProgress.map((p) => [String(p.problemId), p])
    );

    let solvedCount = 0;
    let attemptedCount = 0;
    const topicBreakdown = {};

    for (const prob of problems) {
      if (!topicBreakdown[prob.topic]) {
        topicBreakdown[prob.topic] = { total: 0, solved: 0 };
      }
      topicBreakdown[prob.topic].total += 1;

      const prog = progressMap.get(String(prob._id));
      if (prog?.status === 'Solved') {
        solvedCount += 1;
        topicBreakdown[prob.topic].solved += 1;
      } else if (prog?.status === 'Attempted') {
        attemptedCount += 1;
      }
    }

    const avgTestAccuracy =
      attempts.length > 0
        ? Math.round(attempts.reduce((sum, a) => sum + a.accuracy, 0) / attempts.length)
        : 0;

    const hrPracticedCount = req.user.hrResponses.filter((r) => r.practiced).length;
    const dsaRatio = totalProblems > 0 ? solvedCount / totalProblems : 0;
    const hrRatio = Math.min(hrPracticedCount / 6, 1);
    const testRatio = avgTestAccuracy / 100;

    // Weighted Placement Readiness Score (out of 100)
    const readinessScore = Math.round(dsaRatio * 50 + testRatio * 35 + hrRatio * 15);

    res.json({
      readinessScore,
      streakDays: req.user.streakDays || 1,
      dsaStats: {
        total: totalProblems,
        solved: solvedCount,
        attempted: attemptedCount,
        topicBreakdown,
      },
      testStats: {
        attemptsCount: attempts.length,
        avgAccuracy: avgTestAccuracy,
        recentAttempts: attempts,
      },
      hrStats: {
        practiced: hrPracticedCount,
        target: 6,
      },
      upcomingDrives: companies,
      experiencesCount,
    });
  } catch (err) {
    next(err);
  }
});

// GET /api/auth/admin/overview
router.get('/admin/overview', protect, requireAdmin, async (req, res, next) => {
  try {
    const [studentsCount, problemsCount, testsCount, companiesCount, experiencesCount, attemptsCount] =
      await Promise.all([
        User.countDocuments({ role: 'student' }),
        Problem.countDocuments(),
        (await import('../models/MockTest.js')).default.countDocuments(),
        Company.countDocuments(),
        InterviewExperience.countDocuments(),
        TestAttempt.countDocuments(),
      ]);

    res.json({
      studentsCount,
      problemsCount,
      testsCount,
      companiesCount,
      experiencesCount,
      attemptsCount,
    });
  } catch (err) {
    next(err);
  }
});

export default router;
