import express from 'express';
import MockTest from '../models/MockTest.js';
import TestAttempt from '../models/TestAttempt.js';
import { protect, requireAdmin } from '../middleware/auth.js';
import { updateActivityStreak } from '../utils/userHelpers.js';

const router = express.Router();

// GET /api/tests
router.get('/', protect, async (req, res, next) => {
  try {
    const { category } = req.query;
    const filter = category && category !== 'All' ? { category } : {};

    const tests = await MockTest.find(filter)
      .select('title category difficulty durationMinutes description questions._id')
      .sort({ createdAt: 1 })
      .lean();

    const formatted = tests.map((t) => ({
      ...t,
      questionCount: t.questions.length,
      questions: undefined,
    }));

    res.json({ tests: formatted });
  } catch (err) {
    next(err);
  }
});

// GET /api/tests/attempts/me
router.get('/attempts/me', protect, async (req, res, next) => {
  try {
    const attempts = await TestAttempt.find({ user: req.user._id })
      .populate('mockTest', 'title category difficulty')
      .sort({ createdAt: -1 })
      .lean();

    res.json({ attempts });
  } catch (err) {
    next(err);
  }
});

// GET /api/tests/:id (omits correctIndex until submission)
router.get('/:id', protect, async (req, res, next) => {
  try {
    const test = await MockTest.findById(req.params.id).lean();
    if (!test) return res.status(404).json({ message: 'Mock test not found' });

    const safeQuestions = test.questions.map((q) => ({
      _id: q._id,
      prompt: q.prompt,
      options: q.options,
      topicTag: q.topicTag,
    }));

    res.json({
      test: {
        ...test,
        questions: safeQuestions,
      },
    });
  } catch (err) {
    next(err);
  }
});

// POST /api/tests/:id/submit
router.post('/:id/submit', protect, async (req, res, next) => {
  try {
    const { answers = [], timeTakenSeconds = 0 } = req.body;
    const test = await MockTest.findById(req.params.id).lean();
    if (!test) return res.status(404).json({ message: 'Mock test not found' });

    let score = 0;
    const review = test.questions.map((q, index) => {
      const selectedIndex = typeof answers[index] === 'number' ? answers[index] : -1;
      const isCorrect = selectedIndex === q.correctIndex;
      if (isCorrect) score += 1;

      return {
        questionId: q._id,
        prompt: q.prompt,
        options: q.options,
        selectedIndex,
        correctIndex: q.correctIndex,
        isCorrect,
        explanation: q.explanation,
        topicTag: q.topicTag,
      };
    });

    const totalQuestions = test.questions.length;
    const accuracy = totalQuestions > 0 ? Math.round((score / totalQuestions) * 100) : 0;

    const attempt = await TestAttempt.create({
      user: req.user._id,
      mockTest: test._id,
      answers,
      score,
      totalQuestions,
      accuracy,
      timeTakenSeconds,
    });

    updateActivityStreak(req.user);
    await req.user.save();

    res.status(201).json({
      attempt,
      score,
      totalQuestions,
      accuracy,
      review,
    });
  } catch (err) {
    next(err);
  }
});

// POST /api/tests (admin)
router.post('/', protect, requireAdmin, async (req, res, next) => {
  try {
    const test = await MockTest.create(req.body);
    res.status(201).json({ test });
  } catch (err) {
    next(err);
  }
});

export default router;
