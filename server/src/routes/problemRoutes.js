import express from 'express';
import Problem from '../models/Problem.js';
import { protect, requireAdmin } from '../middleware/auth.js';
import { updateActivityStreak } from '../utils/userHelpers.js';

const router = express.Router();

// GET /api/problems
router.get('/', protect, async (req, res, next) => {
  try {
    const { topic, difficulty, company, search } = req.query;
    const filter = {};

    if (topic && topic !== 'All') filter.topic = topic;
    if (difficulty && difficulty !== 'All') filter.difficulty = difficulty;
    if (company && company !== 'All') filter.companies = company;
    if (search) {
      filter.title = { $regex: String(search).trim(), $options: 'i' };
    }

    const problems = await Problem.find(filter).sort({ topic: 1, difficulty: 1, createdAt: 1 }).lean();
    const progressMap = new Map(
      req.user.dsaProgress.map((item) => [String(item.problemId), item])
    );

    const enriched = problems.map((p) => {
      const userProg = progressMap.get(String(p._id));
      return {
        ...p,
        userStatus: userProg?.status || 'Todo',
        userNotes: userProg?.notes || '',
        bookmarked: Boolean(userProg?.bookmarked),
      };
    });

    res.json({ problems: enriched });
  } catch (err) {
    next(err);
  }
});

// PUT /api/problems/:id/progress
router.put('/:id/progress', protect, async (req, res, next) => {
  try {
    const { id } = req.params;
    const { status, notes, bookmarked } = req.body;

    const problem = await Problem.findById(id);
    if (!problem) {
      return res.status(404).json({ message: 'Problem not found' });
    }

    const idx = req.user.dsaProgress.findIndex((p) => String(p.problemId) === id);
    if (idx >= 0) {
      if (status !== undefined) req.user.dsaProgress[idx].status = status;
      if (notes !== undefined) req.user.dsaProgress[idx].notes = notes;
      if (bookmarked !== undefined) req.user.dsaProgress[idx].bookmarked = bookmarked;
      req.user.dsaProgress[idx].updatedAt = new Date();
    } else {
      req.user.dsaProgress.push({
        problemId: id,
        status: status || 'Todo',
        notes: notes || '',
        bookmarked: Boolean(bookmarked),
      });
    }

    updateActivityStreak(req.user);
    await req.user.save();

    res.json({
      problemId: id,
      status: idx >= 0 ? req.user.dsaProgress[idx].status : status || 'Todo',
      notes: idx >= 0 ? req.user.dsaProgress[idx].notes : notes || '',
      bookmarked: idx >= 0 ? req.user.dsaProgress[idx].bookmarked : Boolean(bookmarked),
    });
  } catch (err) {
    next(err);
  }
});

// POST /api/problems (admin)
router.post('/', protect, requireAdmin, async (req, res, next) => {
  try {
    const problem = await Problem.create(req.body);
    res.status(201).json({ problem });
  } catch (err) {
    next(err);
  }
});

// DELETE /api/problems/:id (admin)
router.delete('/:id', protect, requireAdmin, async (req, res, next) => {
  try {
    const deleted = await Problem.findByIdAndDelete(req.params.id);
    if (!deleted) return res.status(404).json({ message: 'Problem not found' });
    res.json({ message: 'Problem removed' });
  } catch (err) {
    next(err);
  }
});

export default router;
