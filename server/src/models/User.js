import mongoose from 'mongoose';
import bcrypt from 'bcryptjs';

const dsaProgressSchema = new mongoose.Schema(
  {
    problemId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Problem',
      required: true,
    },
    status: {
      type: String,
      enum: ['Todo', 'Attempted', 'Solved'],
      default: 'Todo',
    },
    notes: {
      type: String,
      default: '',
      maxlength: 2000,
    },
    bookmarked: {
      type: Boolean,
      default: false,
    },
    updatedAt: {
      type: Date,
      default: Date.now,
    },
  },
  { _id: false }
);

const hrResponseSchema = new mongoose.Schema(
  {
    questionId: { type: String, required: true },
    question: { type: String, required: true },
    draftAnswer: { type: String, default: '', maxlength: 3000 },
    practiced: { type: Boolean, default: false },
    updatedAt: { type: Date, default: Date.now },
  },
  { _id: false }
);

const driveApplicationSchema = new mongoose.Schema(
  {
    companyId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Company',
      required: true,
    },
    status: {
      type: String,
      enum: ['Interested', 'Applied', 'Shortlisted', 'Interviewing', 'Selected', 'Rejected'],
      default: 'Interested',
    },
    updatedAt: {
      type: Date,
      default: Date.now,
    },
  },
  { _id: false }
);

const userSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: [true, 'Name is required'],
      trim: true,
      minlength: 2,
      maxlength: 80,
    },
    email: {
      type: String,
      required: [true, 'Email is required'],
      unique: true,
      lowercase: true,
      trim: true,
    },
    password: {
      type: String,
      required: [true, 'Password is required'],
      minlength: 6,
      select: false,
    },
    role: {
      type: String,
      enum: ['student', 'admin'],
      default: 'student',
    },
    college: {
      type: String,
      default: 'State Institute of Technology',
      trim: true,
    },
    branch: {
      type: String,
      default: 'CSE',
      trim: true,
    },
    graduationYear: {
      type: Number,
      default: 2027,
    },
    cgpa: {
      type: Number,
      default: 8.0,
      min: 0,
      max: 10,
    },
    targetCompanies: {
      type: [String],
      default: ['Amazon', 'Microsoft', 'TCS Digital'],
    },
    skills: {
      type: [String],
      default: ['JavaScript', 'React', 'Node.js', 'Data Structures'],
    },
    resumeUrl: {
      type: String,
      default: '',
      trim: true,
    },
    bio: {
      type: String,
      default: '',
      maxlength: 500,
    },
    dsaProgress: {
      type: [dsaProgressSchema],
      default: [],
    },
    hrResponses: {
      type: [hrResponseSchema],
      default: [],
    },
    driveApplications: {
      type: [driveApplicationSchema],
      default: [],
    },
    streakDays: {
      type: Number,
      default: 1,
    },
    lastActiveDate: {
      type: String,
      default: () => new Date().toISOString().slice(0, 10),
    },
  },
  { timestamps: true }
);

userSchema.pre('save', async function hashPassword(next) {
  if (!this.isModified('password')) return next();
  const salt = await bcrypt.genSalt(10);
  this.password = await bcrypt.hash(this.password, salt);
  next();
});

userSchema.methods.comparePassword = async function comparePassword(candidate) {
  return bcrypt.compare(candidate, this.password);
};

const User = mongoose.model('User', userSchema);
export default User;
