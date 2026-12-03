import mongoose from 'mongoose';

const hiringRoundSchema = new mongoose.Schema(
  {
    roundName: { type: String, required: true },
    description: { type: String, default: '' },
  },
  { _id: false }
);

const companySchema = new mongoose.Schema(
  {
    name: { type: String, required: true, trim: true },
    role: { type: String, required: true, trim: true },
    ctc: { type: String, required: true, trim: true },
    location: { type: String, default: 'Bengaluru / Hybrid' },
    minCgpa: { type: Number, default: 6.5, min: 0, max: 10 },
    eligibleBranches: {
      type: [String],
      default: ['CSE', 'IT', 'ECE'],
    },
    driveDate: { type: String, required: true },
    applicationDeadline: { type: String, default: '' },
    status: {
      type: String,
      enum: ['Upcoming', 'Open', 'Closed'],
      default: 'Open',
    },
    hiringRounds: { type: [hiringRoundSchema], default: [] },
    syllabus: { type: [String], default: [] },
    tips: { type: [String], default: [] },
    website: { type: String, default: '' },
  },
  { timestamps: true }
);

const Company = mongoose.model('Company', companySchema);
export default Company;
