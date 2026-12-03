import express from 'express';
import Company from '../models/Company.js';
import { protect, requireAdmin } from '../middleware/auth.js';

const router = express.Router();

// GET /api/companies
router.get('/', protect, async (req, res, next) => {
  try {
    const companies = await Company.find().sort({ driveDate: 1 }).lean();
    const appMap = new Map(
      req.user.driveApplications.map((a) => [String(a.companyId), a.status])
    );

    const enriched = companies.map((c) => {
      const cgpaOk = (req.user.cgpa || 0) >= (c.minCgpa || 0);
      const branchOk =
        !c.eligibleBranches?.length ||
        c.eligibleBranches.includes('All') ||
        c.eligibleBranches.includes(req.user.branch);

      return {
        ...c,
        isEligible: cgpaOk && branchOk,
        applicationStatus: appMap.get(String(c._id)) || null,
      };
    });

    res.json({ companies: enriched });
  } catch (err) {
    next(err);
  }
});

// PUT /api/companies/:id/track
router.put('/:id/track', protect, async (req, res, next) => {
  try {
    const { status } = req.body;
    const company = await Company.findById(req.params.id);
    if (!company) return res.status(404).json({ message: 'Company drive not found' });

    const idx = req.user.driveApplications.findIndex(
      (a) => String(a.companyId) === req.params.id
    );

    if (!status) {
      if (idx >= 0) req.user.driveApplications.splice(idx, 1);
    } else if (idx >= 0) {
      req.user.driveApplications[idx].status = status;
      req.user.driveApplications[idx].updatedAt = new Date();
    } else {
      req.user.driveApplications.push({
        companyId: req.params.id,
        status,
      });
    }

    await req.user.save();
    res.json({ companyId: req.params.id, applicationStatus: status || null });
  } catch (err) {
    next(err);
  }
});

// POST /api/companies (admin)
router.post('/', protect, requireAdmin, async (req, res, next) => {
  try {
    const company = await Company.create(req.body);
    res.status(201).json({ company });
  } catch (err) {
    next(err);
  }
});

// DELETE /api/companies/:id (admin)
router.delete('/:id', protect, requireAdmin, async (req, res, next) => {
  try {
    const deleted = await Company.findByIdAndDelete(req.params.id);
    if (!deleted) return res.status(404).json({ message: 'Company not found' });
    res.json({ message: 'Company drive deleted' });
  } catch (err) {
    next(err);
  }
});

export default router;
