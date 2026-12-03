import dotenv from 'dotenv';
import { fileURLToPath } from 'url';
import User from '../models/User.js';
import Problem from '../models/Problem.js';
import Company from '../models/Company.js';
import InterviewExperience from '../models/InterviewExperience.js';
import { connectDB, disconnectDB } from '../config/db.js';

dotenv.config();

const PROBLEMS = [
  {
    title: 'Two Sum',
    topic: 'Arrays',
    difficulty: 'Easy',
    companies: ['Amazon', 'Google', 'TCS Digital', 'Infosys SP'],
    practiceUrl: 'https://leetcode.com/problems/two-sum/',
    hint: 'Store visited numbers and their indices in a HashMap while iterating.',
    approachSummary: 'Single-pass hash map lookup checking if (target - num) already exists.',
    timeComplexity: 'O(n)',
    spaceComplexity: 'O(n)',
  },
  {
    title: 'Maximum Subarray (Kadane’s Algorithm)',
    topic: 'Arrays',
    difficulty: 'Medium',
    companies: ['Microsoft', 'Amazon', 'Flipkart'],
    practiceUrl: 'https://leetcode.com/problems/maximum-subarray/',
    hint: 'Track running sum and reset to current element when running sum turns negative.',
    approachSummary: 'Dynamic running subarray sum keeping global maximum.',
    timeComplexity: 'O(n)',
    spaceComplexity: 'O(1)',
  },
  {
    title: 'Merge Intervals',
    topic: 'Arrays',
    difficulty: 'Medium',
    companies: ['Google', 'Amazon', 'Atlassian'],
    practiceUrl: 'https://leetcode.com/problems/merge-intervals/',
    hint: 'Sort intervals by start time first, then merge overlapping adjacent intervals.',
    approachSummary: 'Sort by start coordinate and extend end of last merged interval on overlap.',
    timeComplexity: 'O(n log n)',
    spaceComplexity: 'O(n)',
  },
  {
    title: 'Longest Substring Without Repeating Characters',
    topic: 'Strings',
    difficulty: 'Medium',
    companies: ['Amazon', 'Microsoft', 'Adobe'],
    practiceUrl: 'https://leetcode.com/problems/longest-substring-without-repeating-characters/',
    hint: 'Use a sliding window with a map recording the last seen index of each character.',
    approachSummary: 'Two-pointer sliding window jumping left pointer past duplicate characters.',
    timeComplexity: 'O(n)',
    spaceComplexity: 'O(min(m, n))',
  },
  {
    title: 'Valid Anagram',
    topic: 'Strings',
    difficulty: 'Easy',
    companies: ['TCS Digital', 'Accenture', 'Infosys SP'],
    practiceUrl: 'https://leetcode.com/problems/valid-anagram/',
    hint: 'Count character frequencies using a 26-length array or hash map.',
    approachSummary: 'Increment counts for first string, decrement for second, verify all zeros.',
    timeComplexity: 'O(n)',
    spaceComplexity: 'O(1)',
  },
  {
    title: 'Reverse Linked List',
    topic: 'Linked List',
    difficulty: 'Easy',
    companies: ['Amazon', 'Microsoft', 'TCS Digital'],
    practiceUrl: 'https://leetcode.com/problems/reverse-linked-list/',
    hint: 'Maintain three pointers: prev, curr, and nextTemp.',
    approachSummary: 'Iterative pointer reversal in-place from head to tail.',
    timeComplexity: 'O(n)',
    spaceComplexity: 'O(1)',
  },
  {
    title: 'LRU Cache',
    topic: 'Linked List',
    difficulty: 'Hard',
    companies: ['Amazon', 'Google', 'Flipkart'],
    practiceUrl: 'https://leetcode.com/problems/lru-cache/',
    hint: 'Combine a HashMap for O(1) lookup with a Doubly Linked List for O(1) eviction.',
    approachSummary: 'Doubly linked list keeps most recently used at front and least used at tail.',
    timeComplexity: 'O(1)',
    spaceComplexity: 'O(capacity)',
  },
  {
    title: 'Valid Parentheses',
    topic: 'Stacks & Queues',
    difficulty: 'Easy',
    companies: ['Amazon', 'TCS Digital', 'Infosys SP'],
    practiceUrl: 'https://leetcode.com/problems/valid-parentheses/',
    hint: 'Push opening brackets on a stack and match closing brackets with stack top.',
    approachSummary: 'Stack-based bracket matching with early mismatch exit.',
    timeComplexity: 'O(n)',
    spaceComplexity: 'O(n)',
  },
  {
    title: 'Next Greater Element I',
    topic: 'Stacks & Queues',
    difficulty: 'Medium',
    companies: ['Flipkart', 'Microsoft', 'Amazon'],
    practiceUrl: 'https://leetcode.com/problems/next-greater-element-i/',
    hint: 'Use a monotonic decreasing stack while scanning the array.',
    approachSummary: 'Monotonic stack records next greater value in a map during single pass.',
    timeComplexity: 'O(n)',
    spaceComplexity: 'O(n)',
  },
  {
    title: 'Binary Tree Level Order Traversal',
    topic: 'Trees',
    difficulty: 'Medium',
    companies: ['Microsoft', 'Amazon', 'Flipkart'],
    practiceUrl: 'https://leetcode.com/problems/binary-tree-level-order-traversal/',
    hint: 'Use a Queue and process nodes level by level using current queue size.',
    approachSummary: 'Breadth-First Search grouping each queue wave into a level array.',
    timeComplexity: 'O(n)',
    spaceComplexity: 'O(n)',
  },
  {
    title: 'Lowest Common Ancestor of a Binary Tree',
    topic: 'Trees',
    difficulty: 'Medium',
    companies: ['Google', 'Amazon', 'Microsoft'],
    practiceUrl: 'https://leetcode.com/problems/lowest-common-ancestor-of-a-binary-tree/',
    hint: 'Recurse left and right; if both return non-null, current node is the LCA.',
    approachSummary: 'Post-order DFS bubbling up found target nodes.',
    timeComplexity: 'O(n)',
    spaceComplexity: 'O(h)',
  },
  {
    title: 'Number of Islands',
    topic: 'Graphs',
    difficulty: 'Medium',
    companies: ['Amazon', 'Google', 'Microsoft'],
    practiceUrl: 'https://leetcode.com/problems/number-of-islands/',
    hint: 'Run DFS or BFS whenever you hit an unvisited "1" cell and mark connected land visited.',
    approachSummary: 'Grid flood-fill counting connected components.',
    timeComplexity: 'O(m * n)',
    spaceComplexity: 'O(m * n)',
  },
  {
    title: 'Course Schedule (Cycle Detection)',
    topic: 'Graphs',
    difficulty: 'Medium',
    companies: ['Google', 'Flipkart', 'Atlassian'],
    practiceUrl: 'https://leetcode.com/problems/course-schedule/',
    hint: 'Use Kahn’s BFS topological sort with in-degrees or 3-color DFS.',
    approachSummary: 'Topological sort verifying all courses can be processed without a cycle.',
    timeComplexity: 'O(V + E)',
    spaceComplexity: 'O(V + E)',
  },
  {
    title: 'Climbing Stairs',
    topic: 'Dynamic Programming',
    difficulty: 'Easy',
    companies: ['TCS Digital', 'Accenture', 'Amazon'],
    practiceUrl: 'https://leetcode.com/problems/climbing-stairs/',
    hint: 'Number of ways to reach step i equals ways(i-1) + ways(i-2).',
    approachSummary: 'Space-optimized Fibonacci DP using two variables.',
    timeComplexity: 'O(n)',
    spaceComplexity: 'O(1)',
  },
  {
    title: '0/1 Knapsack / Partition Equal Subset Sum',
    topic: 'Dynamic Programming',
    difficulty: 'Medium',
    companies: ['Amazon', 'Microsoft', 'Infosys SP'],
    practiceUrl: 'https://leetcode.com/problems/partition-equal-subset-sum/',
    hint: 'Check if total sum is even, then solve subset sum for target = sum / 2.',
    approachSummary: '1D boolean DP iterating target sum backwards.',
    timeComplexity: 'O(n * target)',
    spaceComplexity: 'O(target)',
  },
  {
    title: 'Edit Distance',
    topic: 'Dynamic Programming',
    difficulty: 'Hard',
    companies: ['Google', 'Microsoft', 'Atlassian'],
    practiceUrl: 'https://leetcode.com/problems/edit-distance/',
    hint: 'Define dp[i][j] as min operations to convert word1[0..i) to word2[0..j).',
    approachSummary: '2D DP handling insert, delete, and replace transitions.',
    timeComplexity: 'O(m * n)',
    spaceComplexity: 'O(m * n)',
  },
  {
    title: 'Search in Rotated Sorted Array',
    topic: 'Binary Search',
    difficulty: 'Medium',
    companies: ['Amazon', 'Microsoft', 'Flipkart'],
    practiceUrl: 'https://leetcode.com/problems/search-in-rotated-sorted-array/',
    hint: 'At least one half [low..mid] or [mid..high] is always sorted.',
    approachSummary: 'Modified binary search checking which half is sorted before narrowing.',
    timeComplexity: 'O(log n)',
    spaceComplexity: 'O(1)',
  },
  {
    title: 'Activity Selection / N Meetings in One Room',
    topic: 'Greedy',
    difficulty: 'Easy',
    companies: ['Flipkart', 'TCS Digital', 'Infosys SP'],
    practiceUrl: 'https://www.geeksforgeeks.org/problems/n-meetings-in-one-room-1587115620/1',
    hint: 'Always pick the meeting that finishes earliest.',
    approachSummary: 'Sort meetings by end time and greedily choose non-overlapping intervals.',
    timeComplexity: 'O(n log n)',
    spaceComplexity: 'O(n)',
  },
  {
    title: 'Second Highest Salary (SQL)',
    topic: 'SQL & DBMS',
    difficulty: 'Medium',
    companies: ['TCS Digital', 'Accenture', 'Amazon'],
    practiceUrl: 'https://leetcode.com/problems/second-highest-salary/',
    hint: 'Use MAX(salary) WHERE salary < (SELECT MAX(salary) FROM Employee) or DENSE_RANK().',
    approachSummary: 'Subquery filtering out the maximum salary and taking the next max.',
    timeComplexity: 'O(n)',
    spaceComplexity: 'O(1)',
  },
  {
    title: 'Employees Earning More Than Their Managers',
    topic: 'SQL & DBMS',
    difficulty: 'Easy',
    companies: ['Infosys SP', 'Accenture', 'Flipkart'],
    practiceUrl: 'https://leetcode.com/problems/employees-earning-more-than-their-managers/',
    hint: 'Self-join the Employee table on e.managerId = m.id.',
    approachSummary: 'INNER JOIN Employee with itself comparing e.salary > m.salary.',
    timeComplexity: 'O(n)',
    spaceComplexity: 'O(1)',
  },
];

const COMPANIES = [
  {
    name: 'Amazon',
    role: 'SDE-1 (University Grad)',
    ctc: '28 LPA',
    location: 'Bengaluru / Hyderabad',
    minCgpa: 7.5,
    eligibleBranches: ['CSE', 'IT', 'ECE'],
    driveDate: '2026-12-18',
    applicationDeadline: '2026-12-12',
    status: 'Open',
    hiringRounds: [
      { roundName: 'Online Assessment', description: '2 DSA coding problems (90 mins) + Workstyle Leadership survey' },
      { roundName: 'Technical Round 1', description: 'DSA live coding on Trees, Graphs, or Sliding Window + Time complexity' },
      { roundName: 'Technical Round 2', description: 'Problem solving + CS Fundamentals (OS/DBMS) + Project deep dive' },
      { roundName: 'Bar Raiser / HR', description: 'Amazon Leadership Principles (Ownership, Dive Deep, Bias for Action)' },
    ],
    syllabus: ['Trees & Graphs', 'Dynamic Programming', 'Sliding Window', 'OS & DBMS', 'Leadership Principles'],
    tips: [
      'Prepare 2 STAR stories for each core Leadership Principle.',
      'Always clarify edge cases and constraints before coding.',
    ],
    website: 'https://www.amazon.jobs',
  },
  {
    name: 'Microsoft',
    role: 'Software Engineer',
    ctc: '32 LPA',
    location: 'Hyderabad / Noida',
    minCgpa: 8.0,
    eligibleBranches: ['CSE', 'IT'],
    driveDate: '2026-12-22',
    applicationDeadline: '2026-12-15',
    status: 'Open',
    hiringRounds: [
      { roundName: 'Codility Online Test', description: '2-3 medium/hard algorithmic questions' },
      { roundName: 'Technical Interviews (2 Rounds)', description: 'Clean modular code, Arrays/Trees/DP, Low-level design' },
      { roundName: 'AA (As Appropriate) Round', description: 'System thinking, culture fit, and engineering tradeoffs' },
    ],
    syllabus: ['Arrays & Strings', 'Binary Trees', 'System Design Basics', 'OOP Design'],
    tips: [
      'Write production-ready variable names and modular helper functions.',
      'Explain your thought process aloud while dry-running test cases.',
    ],
    website: 'https://careers.microsoft.com',
  },
  {
    name: 'TCS Digital',
    role: 'Systems Engineer (Digital)',
    ctc: '7.5 LPA',
    location: 'Pune / Chennai / Pan-India',
    minCgpa: 6.5,
    eligibleBranches: ['All'],
    driveDate: '2026-12-14',
    applicationDeadline: '2026-12-10',
    status: 'Open',
    hiringRounds: [
      { roundName: 'TCS NQT Integrated Test', description: 'Foundation Quant, Reasoning, Verbal + Advanced Coding (2 problems)' },
      { roundName: 'Technical + Managerial + HR', description: 'Resume projects, SQL queries, OOPs, and adaptability questions' },
    ],
    syllabus: ['Quantitative Aptitude', 'Logical Reasoning', 'Arrays & Strings', 'SQL & OOPs'],
    tips: [
      'Practice fast mental math for NQT sectional cutoffs.',
      'Know every single line and API endpoint in your college MERN project.',
    ],
    website: 'https://www.tcs.com/careers',
  },
  {
    name: 'Flipkart',
    role: 'SDE-1 (Campus)',
    ctc: '26 LPA',
    location: 'Bengaluru',
    minCgpa: 7.5,
    eligibleBranches: ['CSE', 'IT', 'ECE'],
    driveDate: '2027-01-08',
    applicationDeadline: '2026-12-28',
    status: 'Upcoming',
    hiringRounds: [
      { roundName: 'Coding Assessment', description: '3 coding problems focusing on Graphs, DP, and Greedy' },
      { roundName: 'Machine Coding / LLD', description: 'Design a clean console application (e.g., Parking Lot / Splitwise)' },
      { roundName: 'Problem Solving & Hiring Manager', description: 'DSA + System scalability + Behavioral' },
    ],
    syllabus: ['Graphs & DP', 'Machine Coding (OOP)', 'REST APIs', 'Concurrency Basics'],
    tips: [
      'Focus on clean interfaces and separation of concerns during machine coding.',
    ],
    website: 'https://www.flipkartcareers.com',
  },
  {
    name: 'Infosys SP',
    role: 'Specialist Programmer',
    ctc: '9.5 LPA',
    location: 'Bengaluru / Mysuru',
    minCgpa: 6.8,
    eligibleBranches: ['CSE', 'IT', 'ECE', 'EEE'],
    driveDate: '2027-01-15',
    applicationDeadline: '2027-01-05',
    status: 'Upcoming',
    hiringRounds: [
      { roundName: 'HackWithInfy / Coding Round', description: '3 DSA problems ranging from Greedy to Dynamic Programming' },
      { roundName: 'Technical + HR Interview', description: 'DSA walkthrough, DBMS normalization, and full-stack architecture' },
    ],
    syllabus: ['Greedy & DP', 'DBMS & SQL', 'Web Development', 'Verbal Ability'],
    tips: [
      'Solve at least 2 of 3 coding problems cleanly with optimal time complexity.',
    ],
    website: 'https://www.infosys.com/careers',
  },
];

export async function ensureSeededAdmin() {
  const adminEmail = (process.env.SEED_ADMIN_EMAIL || '').toLowerCase().trim();
  const adminPassword = (process.env.SEED_ADMIN_PASSWORD || '').trim();
  if (!adminEmail || !adminPassword) {
    console.log('[Seed] SEED_ADMIN_EMAIL or SEED_ADMIN_PASSWORD not set; skipping admin sync.');
    return null;
  }

  if (adminPassword.length < 6) {
    console.warn('[Seed] SEED_ADMIN_PASSWORD must be at least 6 characters; admin account was not created.');
    return null;
  }

  const existing = await User.findOne({ email: adminEmail }).select('+password');
  if (existing) {
    let changed = false;
    if (existing.role !== 'admin') {
      existing.role = 'admin';
      changed = true;
    }
    const passwordMatches = await existing.comparePassword(adminPassword);
    if (!passwordMatches) {
      existing.password = adminPassword;
      changed = true;
    }
    if (changed) {
      await existing.save();
    }
    console.log(`[Seed] Synced admin account for ${adminEmail}`);
    return existing;
  }

  const created = await User.create({
    name: 'Placement Cell Coordinator',
    email: adminEmail,
    password: adminPassword,
    role: 'admin',
    college: 'National Institute of Engineering',
    branch: 'Training & Placement Cell',
    graduationYear: 2027,
    cgpa: 9.5,
    bio: 'Campus Placement Coordinator managing company drives and student readiness.',
  });
  console.log(`[Seed] Created admin account for ${adminEmail}`);
  return created;
}

export async function ensureSeeded() {
  const problemCount = await Problem.countDocuments();
  if (problemCount > 0) {
    return { seeded: false };
  }
  return runSeed({ reset: false });
}

export async function runSeed({ reset = true } = {}) {
  if (reset) {
    await Promise.all([
      User.deleteMany({}),
      Problem.deleteMany({}),
      Company.deleteMany({}),
      InterviewExperience.deleteMany({}),
    ]);
  }

  const createdProblems = await Problem.insertMany(PROBLEMS);
  const createdCompanies = await Company.insertMany(COMPANIES);

  const student = await User.create({
    name: 'Aarav Sharma',
    email: 'student@prepcampus.edu',
    password: 'password123',
    role: 'student',
    college: 'National Institute of Engineering',
    branch: 'CSE',
    graduationYear: 2027,
    cgpa: 8.4,
    targetCompanies: ['Amazon', 'Microsoft', 'Flipkart'],
    skills: ['JavaScript', 'React', 'Node.js', 'MongoDB', 'DSA', 'SQL'],
    bio: 'Final-year CSE student preparing for campus SDE placements using the MERN stack.',
    streakDays: 5,
    dsaProgress: [
      {
        problemId: createdProblems[0]._id,
        status: 'Solved',
        notes: 'Used Map for O(n) lookup. Remember to check complement before inserting.',
        bookmarked: true,
      },
      {
        problemId: createdProblems[1]._id,
        status: 'Solved',
        notes: 'Kadane handles all-negative arrays if initialized with nums[0].',
        bookmarked: false,
      },
      {
        problemId: createdProblems[3]._id,
        status: 'Attempted',
        notes: 'Need to revise sliding window left pointer jump condition.',
        bookmarked: true,
      },
      {
        problemId: createdProblems[5]._id,
        status: 'Solved',
        notes: 'Iterative 3-pointer reversal.',
        bookmarked: false,
      },
      {
        problemId: createdProblems[9]._id,
        status: 'Solved',
        notes: 'BFS queue level snapshot using queue.length.',
        bookmarked: false,
      },
    ],
    hrResponses: [
      {
        questionId: 'hr-1',
        question: 'Tell me about yourself and walk me through your resume.',
        draftAnswer:
          'I am a final-year CSE student passionate about full-stack web engineering with MERN and problem solving...',
        practiced: true,
      },
      {
        questionId: 'hr-2',
        question: 'Describe a challenging bug or conflict in a team project and how you resolved it.',
        draftAnswer:
          'Situation: During our college hackathon, our API latency spiked due to N+1 queries. Task: Optimize before demo...',
        practiced: true,
      },
    ],
    driveApplications: [
      { companyId: createdCompanies[0]._id, status: 'Applied' },
      { companyId: createdCompanies[2]._id, status: 'Shortlisted' },
    ],
  });

  const adminEmail =
    process.env.SEED_ADMIN_EMAIL ||
    (process.env.NODE_ENV !== 'production' ? 'admin@prepcampus.edu' : '');
  const adminPassword =
    process.env.SEED_ADMIN_PASSWORD ||
    (process.env.NODE_ENV !== 'production' ? 'password123' : '');

  const admin =
    adminEmail && adminPassword
      ? await User.create({
          name: 'Dr. Meera Nair (Placement Cell)',
          email: adminEmail,
          password: adminPassword,
          role: 'admin',
          college: 'National Institute of Engineering',
          branch: 'Training & Placement Cell',
          graduationYear: 2027,
          cgpa: 9.5,
          bio: 'Campus Placement Coordinator managing company drives and student readiness.',
        })
      : null;

  const secondaryActorId = admin?._id || student._id;

  await InterviewExperience.insertMany([
    {
      author: student._id,
      authorName: 'Riya Verma (Batch 2026)',
      companyName: 'Amazon',
      role: 'SDE-1 Intern + FTE',
      verdict: 'Selected',
      difficulty: 'Medium',
      graduationYear: 2026,
      roundsSummary:
        'Round 1 (OA): 2 coding problems (Sliding Window + Tree BFS). Round 2: 1-hour technical interview focusing on Lowest Common Ancestor and LRU Cache design. Round 3: Bar raiser mixing Graph cycle detection with 3 Leadership Principle behavioral probes.',
      questionsAsked: [
        'Lowest Common Ancestor in a Binary Tree',
        'Design an LRU Cache with O(1) get and put',
        'Tell me about a time you took ownership beyond your scope.',
      ],
      preparationTips:
        'Keep your solutions clean and dry-run edge cases like empty trees or duplicate keys before the interviewer points them out.',
      upvotes: admin ? [student._id, admin._id] : [student._id],
      comments: admin
        ? [
            {
              user: admin._id,
              authorName: 'Dr. Meera Nair (Placement Cell)',
              text: 'Great breakdown! Preparing Leadership Principles early makes a huge difference.',
            },
          ]
        : [],
    },
    {
      author: secondaryActorId,
      authorName: 'Karan Mehta (Batch 2026)',
      companyName: 'TCS Digital',
      role: 'Systems Engineer (Digital)',
      verdict: 'Selected',
      difficulty: 'Easy',
      graduationYear: 2026,
      roundsSummary:
        'Cleared NQT with strong Quant and solved 1.5/2 coding problems. In the 35-minute panel interview, they asked deeply about my MERN full-stack project, JWT authentication flow, SQL JOINs, and 4 pillars of OOP.',
      questionsAsked: [
        'Explain JWT vs Session-based authentication',
        'Write an SQL query for Second Highest Salary',
        'Difference between Abstraction and Encapsulation with real examples',
      ],
      preparationTips:
        'Be 100% honest on your resume. Whatever tech stack you list, expect practical scenario questions on it.',
      upvotes: [student._id],
      comments: [],
    },
    {
      author: student._id,
      authorName: 'Sneha Kulkarni (Batch 2026)',
      companyName: 'Microsoft',
      role: 'Software Engineer',
      verdict: 'Waitlisted',
      difficulty: 'Hard',
      graduationYear: 2026,
      roundsSummary:
        'Online test had 3 tricky array/DP problems. Technical Round 1 covered Search in Rotated Sorted Array and Edit Distance. Round 2 focused on designing a URL shortener and concurrency tradeoffs.',
      questionsAsked: [
        'Search in Rotated Sorted Array',
        'Edit Distance using space-optimized DP',
        'How would you scale a URL shortener to 10M daily clicks?',
      ],
      preparationTips:
        'Practice optimizing 2D DP down to 1D arrays and study basic database indexing + caching concepts.',
      upvotes: [secondaryActorId],
      comments: [],
    },
  ]);

  console.log('[Seed] Database seeded with demo users, 20 DSA problems, 5 drives, and 3 interview experiences.');
  return { seeded: true };
}

const isMainModule = process.argv[1] === fileURLToPath(import.meta.url);
if (isMainModule) {
  (async () => {
    try {
      await connectDB(process.env.MONGO_URI);
      await runSeed({ reset: true });
      await disconnectDB();
      process.exit(0);
    } catch (err) {
      console.error('[Seed] Error:', err);
      process.exit(1);
    }
  })();
}
