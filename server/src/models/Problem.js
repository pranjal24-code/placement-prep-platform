import mongoose from 'mongoose';

const problemSchema = new mongoose.Schema(
  {
    title: {
      type: String,
      required: true,
      trim: true,
    },
    topic: {
      type: String,
      required: true,
      enum: [
        'Arrays',
        'Strings',
        'Linked List',
        'Stacks & Queues',
        'Trees',
        'Graphs',
        'Dynamic Programming',
        'Binary Search',
        'Greedy',
        'SQL & DBMS',
      ],
    },
    difficulty: {
      type: String,
      required: true,
      enum: ['Easy', 'Medium', 'Hard'],
    },
    companies: {
      type: [String],
      default: [],
    },
    practiceUrl: {
      type: String,
      default: 'https://leetcode.com',
    },
    hint: {
      type: String,
      default: '',
    },
    approachSummary: {
      type: String,
      default: '',
    },
    timeComplexity: {
      type: String,
      default: 'O(n)',
    },
    spaceComplexity: {
      type: String,
      default: 'O(1)',
    },
  },
  { timestamps: true }
);

const Problem = mongoose.model('Problem', problemSchema);
export default Problem;
