import { useEffect, useState } from 'react';
import { PlusCircle } from 'lucide-react';
import api from '../api/client';

export default function AdminPage() {
  const [stats, setStats] = useState(null);
  const [notice, setNotice] = useState('');
  const [companyForm, setCompanyForm] = useState({
    name: '',
    role: '',
    ctc: '',
    location: 'Bengaluru',
    minCgpa: 7.0,
    eligibleBranches: 'CSE, IT, ECE',
    driveDate: '2027-01-20',
    syllabus: 'DSA, DBMS, MERN',
  });
  const [problemForm, setProblemForm] = useState({
    title: '',
    topic: 'Arrays',
    difficulty: 'Medium',
    companies: 'Amazon, Google',
    practiceUrl: 'https://leetcode.com',
    hint: '',
    approachSummary: '',
    timeComplexity: 'O(n)',
    spaceComplexity: 'O(1)',
  });

  async function loadStats() {
    const { data } = await api.get('/auth/admin/overview');
    setStats(data);
  }

  useEffect(() => {
    loadStats();
  }, []);

  async function addCompany(e) {
    e.preventDefault();
    setNotice('');
    await api.post('/companies', {
      ...companyForm,
      minCgpa: Number(companyForm.minCgpa),
      eligibleBranches: companyForm.eligibleBranches.split(',').map((s) => s.trim()).filter(Boolean),
      syllabus: companyForm.syllabus.split(',').map((s) => s.trim()).filter(Boolean),
    });
    setNotice(`Published campus drive for ${companyForm.name}!`);
    setCompanyForm({ ...companyForm, name: '', role: '', ctc: '' });
    loadStats();
  }

  async function addProblem(e) {
    e.preventDefault();
    setNotice('');
    await api.post('/problems', {
      ...problemForm,
      companies: problemForm.companies.split(',').map((s) => s.trim()).filter(Boolean),
    });
    setNotice(`Added DSA problem "${problemForm.title}" to the sheet!`);
    setProblemForm({ ...problemForm, title: '', hint: '', approachSummary: '' });
    loadStats();
  }

  return (
    <div>
      <div className="page-header">
        <div>
          <h1 className="page-title">Placement Cell Coordinator Panel</h1>
          <p className="page-subtitle">
            Manage campus recruitment drives, DSA practice problems, and view platform activity.
          </p>
        </div>
      </div>

      {notice && <div className="alert alert-success">{notice}</div>}

      {stats && (
        <div className="grid-4" style={{ marginBottom: 20 }}>
          <div className="card stat-card">
            <span className="stat-label">Registered Students</span>
            <span className="stat-value">{stats.studentsCount}</span>
          </div>
          <div className="card stat-card">
            <span className="stat-label">Campus Drives</span>
            <span className="stat-value">{stats.companiesCount}</span>
          </div>
          <div className="card stat-card">
            <span className="stat-label">DSA Problems</span>
            <span className="stat-value">{stats.problemsCount}</span>
          </div>
          <div className="card stat-card">
            <span className="stat-label">Interview Experiences</span>
            <span className="stat-value">{stats.experiencesCount}</span>
          </div>
        </div>
      )}

      <div className="grid-2">
        <form className="card" onSubmit={addCompany} style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
          <h2 style={{ fontSize: '1.1rem', fontWeight: 700 }}>Publish New Campus Drive</h2>
          <div className="grid-2" style={{ gap: 10 }}>
            <div className="field">
              <label className="field-label">Company Name</label>
              <input
                className="input"
                required
                value={companyForm.name}
                onChange={(e) => setCompanyForm({ ...companyForm, name: e.target.value })}
              />
            </div>
            <div className="field">
              <label className="field-label">Role</label>
              <input
                className="input"
                required
                value={companyForm.role}
                onChange={(e) => setCompanyForm({ ...companyForm, role: e.target.value })}
              />
            </div>
          </div>
          <div className="grid-3" style={{ gap: 10 }}>
            <div className="field">
              <label className="field-label">CTC</label>
              <input
                className="input"
                required
                placeholder="14 LPA"
                value={companyForm.ctc}
                onChange={(e) => setCompanyForm({ ...companyForm, ctc: e.target.value })}
              />
            </div>
            <div className="field">
              <label className="field-label">Min CGPA</label>
              <input
                className="input"
                type="number"
                step="0.1"
                value={companyForm.minCgpa}
                onChange={(e) => setCompanyForm({ ...companyForm, minCgpa: e.target.value })}
              />
            </div>
            <div className="field">
              <label className="field-label">Drive Date</label>
              <input
                className="input"
                type="date"
                required
                value={companyForm.driveDate}
                onChange={(e) => setCompanyForm({ ...companyForm, driveDate: e.target.value })}
              />
            </div>
          </div>
          <div className="field">
            <label className="field-label">Eligible Branches (comma-separated)</label>
            <input
              className="input"
              value={companyForm.eligibleBranches}
              onChange={(e) => setCompanyForm({ ...companyForm, eligibleBranches: e.target.value })}
            />
          </div>
          <div className="field">
            <label className="field-label">Syllabus Topics (comma-separated)</label>
            <input
              className="input"
              value={companyForm.syllabus}
              onChange={(e) => setCompanyForm({ ...companyForm, syllabus: e.target.value })}
            />
          </div>
          <button type="submit" className="btn btn-primary">
            <PlusCircle size={15} /> Publish Drive
          </button>
        </form>

        <form className="card" onSubmit={addProblem} style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
          <h2 style={{ fontSize: '1.1rem', fontWeight: 700 }}>Add DSA Sheet Problem</h2>
          <div className="field">
            <label className="field-label">Problem Title</label>
            <input
              className="input"
              required
              value={problemForm.title}
              onChange={(e) => setProblemForm({ ...problemForm, title: e.target.value })}
            />
          </div>
          <div className="grid-2" style={{ gap: 10 }}>
            <div className="field">
              <label className="field-label">Topic</label>
              <select
                className="select"
                value={problemForm.topic}
                onChange={(e) => setProblemForm({ ...problemForm, topic: e.target.value })}
              >
                <option value="Arrays">Arrays</option>
                <option value="Strings">Strings</option>
                <option value="Linked List">Linked List</option>
                <option value="Stacks & Queues">Stacks & Queues</option>
                <option value="Trees">Trees</option>
                <option value="Graphs">Graphs</option>
                <option value="Dynamic Programming">Dynamic Programming</option>
                <option value="Binary Search">Binary Search</option>
                <option value="Greedy">Greedy</option>
                <option value="SQL & DBMS">SQL & DBMS</option>
              </select>
            </div>
            <div className="field">
              <label className="field-label">Difficulty</label>
              <select
                className="select"
                value={problemForm.difficulty}
                onChange={(e) => setProblemForm({ ...problemForm, difficulty: e.target.value })}
              >
                <option value="Easy">Easy</option>
                <option value="Medium">Medium</option>
                <option value="Hard">Hard</option>
              </select>
            </div>
          </div>
          <div className="field">
            <label className="field-label">Companies (comma-separated)</label>
            <input
              className="input"
              value={problemForm.companies}
              onChange={(e) => setProblemForm({ ...problemForm, companies: e.target.value })}
            />
          </div>
          <div className="field">
            <label className="field-label">Hint</label>
            <input
              className="input"
              value={problemForm.hint}
              onChange={(e) => setProblemForm({ ...problemForm, hint: e.target.value })}
            />
          </div>
          <div className="field">
            <label className="field-label">Optimal Approach Summary</label>
            <input
              className="input"
              value={problemForm.approachSummary}
              onChange={(e) => setProblemForm({ ...problemForm, approachSummary: e.target.value })}
            />
          </div>
          <button type="submit" className="btn btn-primary">
            <PlusCircle size={15} /> Add Problem
          </button>
        </form>
      </div>
    </div>
  );
}
