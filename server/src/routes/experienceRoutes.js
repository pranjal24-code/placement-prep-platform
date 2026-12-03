import express from 'express';
import InterviewExperience from '../models/InterviewExperience.js';
import { protect } from '../middleware/auth.js';

const router = express.Router();

// GET /api/experiences
router.get('/', protect, async (req, res, next) => {
  try {
    const { company, verdict, search } = req.query;
    const filter = {};

    if (company && company !== 'All') {
      filter.companyName = { $regex: String(company).trim(), $options: 'i' };
    }
    if (verdict && verdict !== 'All') {
      filter.verdict = verdict;
    }
    if (search) {
      const q = String(search).trim();
      filter.$or = [
        { companyName: { $regex: q, $options: 'i' } },
        { role: { $regex: q, $options: 'i' } },
        { roundsSummary: { $regex: q, $options: 'i' } },
      ];
    }

    const experiences = await InterviewExperience.find(filter)
      .sort({ createdAt: -1 })
      .lean();

    const formatted = experiences.map((exp) => ({
      ...exp,
      upvoteCount: exp.upvotes?.length || 0,
      hasUpvoted: exp.upvotes?.some((id) => String(id) === String(req.user._id)) || false,
    }));

    res.json({ experiences: formatted });
  } catch (err) {
    next(err);
  }
});

// POST /api/experiences
router.post('/', protect, async (req, res, next) => {
  try {
    const {
      companyName,
      role,
      verdict,
      difficulty,
      graduationYear,
      roundsSummary,
      questionsAsked,
      preparationTips,
    } = req.body;

    if (!companyName || !role || !roundsSummary) {
      return res.status(400).json({
        message: 'Company name, role, and rounds summary are required',
      });
    }

    const exp = await InterviewExperience.create({
      author: req.user._id,
      authorName: req.user.name,
      companyName,
      role,
      verdict: verdict || 'Selected',
      difficulty: difficulty || 'Medium',
      graduationYear: graduationYear || req.user.graduationYear || 2026,
      roundsSummary,
      questionsAsked: Array.isArray(questionsAsked)
        ? questionsAsked
        : String(questionsAsked || '')
            .split('\n')
            .map((s) => s.trim())
            .filter(Boolean),
      preparationTips: preparationTips || '',
    });

    res.status(201).json({
      experience: {
        ...exp.toObject(),
        upvoteCount: 0,
        hasUpvoted: false,
      },
    });
  } catch (err) {
    next(err);
  }
});

// PUT /api/experiences/:id/upvote
router.put('/:id/upvote', protect, async (req, res, next) => {
  try {
    const exp = await InterviewExperience.findById(req.params.id);
    if (!exp) return res.status(404).json({ message: 'Experience not found' });

    const uid = String(req.user._id);
    const idx = exp.upvotes.findIndex((id) => String(id) === uid);
    if (idx >= 0) {
      exp.upvotes.splice(idx, 1);
    } else {
      exp.upvotes.push(req.user._id);
    }

    await exp.save();
    res.json({
      upvoteCount: exp.upvotes.length,
      hasUpvoted: idx < 0,
    });
  } catch (err) {
    next(err);
  }
});

// POST /api/experiences/:id/comments
router.post('/:id/comments', protect, async (req, res, next) => {
  try {
    const { text } = req.body;
    if (!text || !text.trim()) {
      return res.status(400).json({ message: 'Comment text is required' });
    }

    const exp = await InterviewExperience.findById(req.params.id);
    if (!exp) return res.status(404).json({ message: 'Experience not found' });

    exp.comments.push({
      user: req.user._id,
      authorName: req.user.name,
      text: text.trim(),
    });
    await exp.save();

    res.status(201).json({ comments: exp.comments });
  } catch (err) {
    next(err);
  }
});

// DELETE /api/experiences/:id
router.delete('/:id', protect, async (req, res, next) => {
  try {
    const exp = await InterviewExperience.findById(req.params.id);
    if (!exp) return res.status(404).json({ message: 'Experience not found' });

    const isOwner = String(exp.author) === String(req.user._id);
    if (!isOwner && req.user.role !== 'admin') {
      return res.status(403).json({ message: 'Not authorized to delete this post' });
    }

    await exp.deleteOne();
    res.json({ message: 'Experience deleted' });
  } catch (err) {
    next(err);
  }
});

export default router;
