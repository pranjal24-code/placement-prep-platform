import mongoose from 'mongoose';

const commentSchema = new mongoose.Schema(
  {
    user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    authorName: { type: String, required: true },
    text: { type: String, required: true, trim: true, maxlength: 1000 },
    createdAt: { type: Date, default: Date.now },
  },
  { _id: true }
);

const interviewExperienceSchema = new mongoose.Schema(
  {
    author: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },
    authorName: { type: String, required: true },
    companyName: { type: String, required: true, trim: true },
    role: { type: String, required: true, trim: true },
    verdict: {
      type: String,
      enum: ['Selected', 'Waitlisted', 'Rejected', 'In Process'],
      default: 'Selected',
    },
    difficulty: {
      type: String,
      enum: ['Easy', 'Medium', 'Hard'],
      default: 'Medium',
    },
    graduationYear: { type: Number, default: 2026 },
    roundsSummary: { type: String, required: true },
    questionsAsked: { type: [String], default: [] },
    preparationTips: { type: String, default: '' },
    upvotes: [{ type: mongoose.Schema.Types.ObjectId, ref: 'User' }],
    comments: { type: [commentSchema], default: [] },
  },
  { timestamps: true }
);

const InterviewExperience = mongoose.model(
  'InterviewExperience',
  interviewExperienceSchema
);
export default InterviewExperience;
