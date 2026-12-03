import { useEffect, useMemo, useState } from 'react';
import { Bookmark, ExternalLink, Search, StickyNote, X } from 'lucide-react';
import api from '../api/client';

const TOPICS = [
  'All',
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
];

export default function DsaSheetPage() {
  const [problems, setProblems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [topic, setTopic] = useState('All');
  const [difficulty, setDifficulty] = useState('All');
  const [statusFilter, setStatusFilter] = useState('All');
  const [search, setSearch] = useState('');
  const [activeProblem, setActiveProblem] = useState(null);
  const [notesDraft, setNotesDraft] = useState('');
  const [savingNotes, setSavingNotes] = useState(false);

  async function fetchProblems() {
    setLoading(true);
    try {
      const { data } = await api.get('/problems');
      setProblems(data.problems);
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    fetchProblems();
  }, []);

  const filtered = useMemo(() => {
    return problems.filter((p) => {
      if (topic !== 'All' && p.topic !== topic) return false;
      if (difficulty !== 'All' && p.difficulty !== difficulty) return false;
      if (statusFilter === 'Bookmarked' && !p.bookmarked) return false;
      if (statusFilter !== 'All' && statusFilter !== 'Bookmarked' && p.userStatus !== statusFilter) {
        return false;
      }
      if (search && !p.title.toLowerCase().includes(search.toLowerCase())) return false;
      return true;
    });
  }, [problems, topic, difficulty, statusFilter, search]);

  const solvedCount = problems.filter((p) => p.userStatus === 'Solved').length;

  async function updateProgress(problemId, patch) {
    const { data } = await api.put(`/problems/${problemId}/progress`, patch);
    setProblems((prev) =>
      prev.map((p) =>
        p._id === problemId
          ? {
              ...p,
              userStatus: data.status,
              userNotes: data.notes,
              bookmarked: data.bookmarked,
            }
          : p
      )
    );
    if (activeProblem?._id === problemId) {
      setActiveProblem((prev) => ({
        ...prev,
        userStatus: data.status,
        userNotes: data.notes,
        bookmarked: data.bookmarked,
      }));
    }
  }

  function openNotes(problem) {
    setActiveProblem(problem);
    setNotesDraft(problem.userNotes || '');
  }

  async function saveNotes() {
    if (!activeProblem) return;
    setSavingNotes(true);
    try {
      await updateProgress(activeProblem._id, { notes: notesDraft });
      setActiveProblem(null);
    } finally {
      setSavingNotes(false);
    }
  }

  function difficultyBadge(diff) {
    if (diff === 'Easy') return 'badge-success';
    if (diff === 'Medium') return 'badge-warning';
    return 'badge-danger';
  }

  return (
    <div>
      <div className="page-header">
        <div>
          <h1 className="page-title">DSA Placement Sheet</h1>
          <p className="page-subtitle">
            Curated coding problems tagged by topic and hiring companies. Solved: {solvedCount} /{' '}
            {problems.length}
          </p>
        </div>
      </div>

      <div className="card" style={{ marginBottom: 18 }}>
        <div className="filters-bar" style={{ marginBottom: 0 }}>
          <div style={{ position: 'relative', flex: '1 1 240px' }}>
            <Search
              size={16}
              style={{
                position: 'absolute',
                left: 11,
                top: '50%',
                transform: 'translateY(-50%)',
                color: 'var(--text-muted)',
              }}
            />
            <input
              className="input"
              style={{ paddingLeft: 34 }}
              placeholder="Search problem title..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
          </div>

          <select
            className="select"
            style={{ width: 190 }}
            value={topic}
            onChange={(e) => setTopic(e.target.value)}
          >
            {TOPICS.map((t) => (
              <option key={t} value={t}>
                Topic: {t}
              </option>
            ))}
          </select>

          <select
            className="select"
            style={{ width: 160 }}
            value={difficulty}
            onChange={(e) => setDifficulty(e.target.value)}
          >
            <option value="All">Difficulty: All</option>
            <option value="Easy">Easy</option>
            <option value="Medium">Medium</option>
            <option value="Hard">Hard</option>
          </select>

          <select
            className="select"
            style={{ width: 170 }}
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
          >
            <option value="All">Status: All</option>
            <option value="Todo">Todo</option>
            <option value="Attempted">Attempted</option>
            <option value="Solved">Solved</option>
            <option value="Bookmarked">Bookmarked</option>
          </select>
        </div>
      </div>

      <div className="card" style={{ padding: 0 }}>
        {loading ? (
          <div style={{ padding: 24 }}>Loading problems...</div>
        ) : (
          <div className="table-wrap">
            <table className="table">
              <thead>
                <tr>
                  <th>Status</th>
                  <th>Problem</th>
                  <th>Topic</th>
                  <th>Difficulty</th>
                  <th>Asked By</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {filtered.map((prob) => (
                  <tr key={prob._id}>
                    <td style={{ width: 145 }}>
                      <select
                        className="select"
                        style={{ padding: '6px 8px', fontSize: '0.83rem' }}
                        value={prob.userStatus}
                        onChange={(e) => updateProgress(prob._id, { status: e.target.value })}
                      >
                        <option value="Todo">Todo</option>
                        <option value="Attempted">Attempted</option>
                        <option value="Solved">Solved</option>
                      </select>
                    </td>
                    <td>
                      <div style={{ fontWeight: 600 }}>{prob.title}</div>
                      <div className="mono" style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>
                        Time: {prob.timeComplexity} • Space: {prob.spaceComplexity}
                      </div>
                    </td>
                    <td>
                      <span className="badge badge-neutral">{prob.topic}</span>
                    </td>
                    <td>
                      <span className={`badge ${difficultyBadge(prob.difficulty)}`}>{prob.difficulty}</span>
                    </td>
                    <td>
                      <div style={{ display: 'flex', flexWrap: 'wrap', gap: 4 }}>
                        {prob.companies.slice(0, 3).map((c) => (
                          <span key={c} className="badge badge-primary">
                            {c}
                          </span>
                        ))}
                      </div>
                    </td>
                    <td>
                      <div style={{ display: 'flex', gap: 6 }}>
                        <button
                          type="button"
                          className="btn btn-secondary btn-sm"
                          onClick={() => openNotes(prob)}
                          title="View Hint & Personal Notes"
                        >
                          <StickyNote size={14} />
                          Notes
                        </button>
                        <button
                          type="button"
                          className={`btn btn-sm ${prob.bookmarked ? 'btn-primary' : 'btn-secondary'}`}
                          onClick={() => updateProgress(prob._id, { bookmarked: !prob.bookmarked })}
                          title="Bookmark"
                        >
                          <Bookmark size={14} />
                        </button>
                        <a
                          href={prob.practiceUrl}
                          target="_blank"
                          rel="noreferrer"
                          className="btn btn-secondary btn-sm"
                          title="Practice Link"
                        >
                          <ExternalLink size={14} />
                        </a>
                      </div>
                    </td>
                  </tr>
                ))}
                {!filtered.length && (
                  <tr>
                    <td colSpan={6} style={{ textAlign: 'center', padding: 28, color: 'var(--text-muted)' }}>
                      No problems match your current filters.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {activeProblem && (
        <div className="modal-backdrop" onClick={() => setActiveProblem(null)}>
          <div className="modal-card" onClick={(e) => e.stopPropagation()}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', gap: 12 }}>
              <div>
                <span className="badge badge-primary" style={{ marginBottom: 6 }}>
                  {activeProblem.topic} • {activeProblem.difficulty}
                </span>
                <h2 style={{ fontSize: '1.25rem', fontWeight: 700 }}>{activeProblem.title}</h2>
              </div>
              <button type="button" className="btn btn-ghost btn-sm" onClick={() => setActiveProblem(null)}>
                <X size={18} />
              </button>
            </div>

            <div
              style={{
                marginTop: 14,
                padding: 14,
                background: '#f8fafc',
                borderRadius: 10,
                border: '1px solid var(--border-color)',
              }}
            >
              <div style={{ fontWeight: 600, fontSize: '0.85rem', marginBottom: 4 }}>Hint</div>
              <p style={{ fontSize: '0.9rem', color: 'var(--text-secondary)', marginBottom: 10 }}>
                {activeProblem.hint || 'Break down constraints and check optimal data structures.'}
              </p>
              <div style={{ fontWeight: 600, fontSize: '0.85rem', marginBottom: 4 }}>Optimal Approach</div>
              <p style={{ fontSize: '0.9rem', color: 'var(--text-secondary)' }}>
                {activeProblem.approachSummary}
              </p>
            </div>

            <div className="field" style={{ marginTop: 16 }}>
              <label className="field-label">Your Personal Notes & Edge Cases</label>
              <textarea
                className="textarea"
                rows={5}
                placeholder="Write your intuition, pitfalls, or revision notes..."
                value={notesDraft}
                onChange={(e) => setNotesDraft(e.target.value)}
              />
            </div>

            <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 10, marginTop: 16 }}>
              <button type="button" className="btn btn-secondary" onClick={() => setActiveProblem(null)}>
                Cancel
              </button>
              <button type="button" className="btn btn-primary" disabled={savingNotes} onClick={saveNotes}>
                {savingNotes ? 'Saving...' : 'Save Notes'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
