import mongoose from 'mongoose';

const questionSchema = new mongoose.Schema(
  {
    prompt: { type: String, required: true },
    options: {
      type: [String],
      required: true,
      validate: [(v) => v.length >= 2, 'At least 2 options required'],
    },
    correctIndex: { type: Number, required: true, min: 0 },
    explanation: { type: String, default: '' },
    topicTag: { type: String, default: 'General' },
  },
  { _id: true }
);

const mockTestSchema = new mongoose.Schema(
  {
    title: { type: String, required: true, trim: true },
    category: {
      type: String,
      required: true,
      enum: [
        'Quantitative Aptitude',
        'Logical Reasoning',
        'Verbal Ability',
        'Core CS (OS/DBMS/CN)',
        'Full-Stack & MERN',
      ],
    },
    difficulty: {
      type: String,
      enum: ['Easy', 'Medium', 'Hard'],
      default: 'Medium',
    },
    durationMinutes: { type: Number, required: true, min: 1 },
    description: { type: String, default: '' },
    questions: { type: [questionSchema], default: [] },
  },
  { timestamps: true }
);

const MockTest = mongoose.model('MockTest', mockTestSchema);
export default MockTest;
