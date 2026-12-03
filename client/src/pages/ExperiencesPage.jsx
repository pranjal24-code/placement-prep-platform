import { useEffect, useState } from 'react';
import { MessageSquare, Plus, Search, ThumbsUp, X } from 'lucide-react';
import api from '../api/client';

export default function ExperiencesPage() {
  const [experiences, setExperiences] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [verdictFilter, setVerdictFilter] = useState('All');
  const [showModal, setShowModal] = useState(false);
  const [commentDrafts, setCommentDrafts] = useState({});
  const [form, setForm] = useState({
    companyName: '',
    role: '',
    verdict: 'Selected',
    difficulty: 'Medium',
    graduationYear: 2026,
    roundsSummary: '',
    questionsAsked: '',
    preparationTips: '',
  });

  async function loadExperiences() {
    setLoading(true);
    try {
      const { data } = await api.get('/experiences');
      setExperiences(data.experiences);
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadExperiences();
  }, []);

  async function toggleUpvote(id) {
    const { data } = await api.put(`/experiences/${id}/upvote`);
    setExperiences((prev) =>
      prev.map((e) =>
        e._id === id
          ? { ...e, upvoteCount: data.upvoteCount, hasUpvoted: data.hasUpvoted }
          : e
      )
    );
  }

  async function submitComment(id) {
    const text = (commentDrafts[id] || '').trim();
    if (!text) return;
    const { data } = await api.post(`/experiences/${id}/comments`, { text });
    setExperiences((prev) =>
      prev.map((e) => (e._id === id ? { ...e, comments: data.comments } : e))
    );
    setCommentDrafts((prev) => ({ ...prev, [id]: '' }));
  }

  async function createExperience(e) {
    e.preventDefault();
    const { data } = await api.post('/experiences', form);
    setExperiences((prev) => [data.experience, ...prev]);
    setShowModal(false);
    setForm({
      companyName: '',
      role: '',
      verdict: 'Selected',
      difficulty: 'Medium',
      graduationYear: 2026,
      roundsSummary: '',
      questionsAsked: '',
      preparationTips: '',
    });
  }

  const filtered = experiences.filter((e) => {
    if (verdictFilter !== 'All' && e.verdict !== verdictFilter) return false;
    if (search) {
      const q = search.toLowerCase();
      return (
        e.companyName.toLowerCase().includes(q) ||
        e.role.toLowerCase().includes(q) ||
        e.roundsSummary.toLowerCase().includes(q)
      );
    }
    return true;
  });

  function verdictBadge(verdict) {
    if (verdict === 'Selected') return 'badge-success';
    if (verdict === 'Waitlisted' || verdict === 'In Process') return 'badge-warning';
    return 'badge-danger';
  }

  return (
    <div>
      <div className="page-header">
        <div>
          <h1 className="page-title">Interview Experiences Hub</h1>
          <p className="page-subtitle">
            Real campus placement rounds, exact questions asked, and senior advice.
          </p>
        </div>
        <button type="button" className="btn btn-primary" onClick={() => setShowModal(true)}>
          <Plus size={16} /> Share Your Experience
        </button>
      </div>

      <div className="card" style={{ marginBottom: 18 }}>
        <div className="filters-bar" style={{ marginBottom: 0 }}>
          <div style={{ position: 'relative', flex: '1 1 250px' }}>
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
              placeholder="Search by company, role, or topic..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
          </div>
          <select
            className="select"
            style={{ width: 170 }}
            value={verdictFilter}
            onChange={(e) => setVerdictFilter(e.target.value)}
          >
            <option value="All">Verdict: All</option>
            <option value="Selected">Selected</option>
            <option value="Waitlisted">Waitlisted</option>
            <option value="In Process">In Process</option>
            <option value="Rejected">Rejected</option>
          </select>
        </div>
      </div>

      {loading ? (
        <div className="card">Loading experiences...</div>
      ) : (
        <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
          {filtered.map((exp) => (
            <div key={exp._id} className="card">
              <div style={{ display: 'flex', justifyContent: 'space-between', flexWrap: 'wrap', gap: 10 }}>
                <div>
                  <h2 style={{ fontSize: '1.15rem', fontWeight: 700 }}>
                    {exp.companyName} — {exp.role}
                  </h2>
                  <div style={{ fontSize: '0.82rem', color: 'var(--text-muted)', marginTop: 2 }}>
                    Shared by {exp.authorName} • Batch {exp.graduationYear}
                  </div>
                </div>
                <div style={{ display: 'flex', gap: 6, alignItems: 'center' }}>
                  <span className={`badge ${verdictBadge(exp.verdict)}`}>{exp.verdict}</span>
                  <span className="badge badge-neutral">{exp.difficulty}</span>
                </div>
              </div>

              <p style={{ marginTop: 14, fontSize: '0.92rem', color: 'var(--text-secondary)' }}>
                {exp.roundsSummary}
              </p>

              {exp.questionsAsked?.length > 0 && (
                <div style={{ marginTop: 12 }}>
                  <div style={{ fontSize: '0.8rem', fontWeight: 700, color: 'var(--text-muted)', marginBottom: 6 }}>
                    QUESTIONS ASKED
                  </div>
                  <ul style={{ paddingLeft: 18, fontSize: '0.89rem', color: 'var(--text-primary)' }}>
                    {exp.questionsAsked.map((q, idx) => (
                      <li key={idx}>{q}</li>
                    ))}
                  </ul>
                </div>
              )}

              {exp.preparationTips && (
                <div
                  style={{
                    marginTop: 12,
                    padding: '10px 12px',
                    background: '#f8fafc',
                    borderRadius: 8,
                    fontSize: '0.88rem',
                    color: 'var(--text-secondary)',
                  }}
                >
                  <strong>Tips:</strong> {exp.preparationTips}
                </div>
              )}

              <div
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: 12,
                  marginTop: 14,
                  paddingTop: 12,
                  borderTop: '1px solid var(--border-color)',
                }}
              >
                <button
                  type="button"
                  className={`btn btn-sm ${exp.hasUpvoted ? 'btn-primary' : 'btn-secondary'}`}
                  onClick={() => toggleUpvote(exp._id)}
                >
                  <ThumbsUp size={14} /> Helpful ({exp.upvoteCount})
                </button>
                <span style={{ fontSize: '0.84rem', color: 'var(--text-muted)' }}>
                  <MessageSquare size={14} style={{ verticalAlign: 'middle', marginRight: 4 }} />
                  {exp.comments?.length || 0} comments
                </span>
              </div>

              {exp.comments?.length > 0 && (
                <div style={{ marginTop: 12, display: 'flex', flexDirection: 'column', gap: 6 }}>
                  {exp.comments.map((c, idx) => (
                    <div
                      key={c._id || idx}
                      style={{
                        fontSize: '0.85rem',
                        padding: '8px 10px',
                        background: '#f8fafc',
                        borderRadius: 8,
                      }}
                    >
                      <strong>{c.authorName}:</strong> {c.text}
                    </div>
                  ))}
                </div>
              )}

              <div style={{ display: 'flex', gap: 8, marginTop: 10 }}>
                <input
                  className="input"
                  placeholder="Ask a follow-up question or leave a comment..."
                  value={commentDrafts[exp._id] || ''}
                  onChange={(e) =>
                    setCommentDrafts((prev) => ({ ...prev, [exp._id]: e.target.value }))
                  }
                />
                <button
                  type="button"
                  className="btn btn-secondary btn-sm"
                  onClick={() => submitComment(exp._id)}
                >
                  Post
                </button>
              </div>
            </div>
          ))}
        </div>
      )}

      {showModal && (
        <div className="modal-backdrop" onClick={() => setShowModal(false)}>
          <div className="modal-card" onClick={(e) => e.stopPropagation()}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 14 }}>
              <h2 style={{ fontSize: '1.22rem', fontWeight: 700 }}>Share Interview Experience</h2>
              <button type="button" className="btn btn-ghost btn-sm" onClick={() => setShowModal(false)}>
                <X size={18} />
              </button>
            </div>

            <form onSubmit={createExperience} style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
              <div className="grid-2" style={{ gap: 10 }}>
                <div className="field">
                  <label className="field-label">Company Name</label>
                  <input
                    className="input"
                    required
                    placeholder="e.g., Flipkart"
                    value={form.companyName}
                    onChange={(e) => setForm({ ...form, companyName: e.target.value })}
                  />
                </div>
                <div className="field">
                  <label className="field-label">Role</label>
                  <input
                    className="input"
                    required
                    placeholder="e.g., SDE-1"
                    value={form.role}
                    onChange={(e) => setForm({ ...form, role: e.target.value })}
                  />
                </div>
              </div>

              <div className="grid-3" style={{ gap: 10 }}>
                <div className="field">
                  <label className="field-label">Verdict</label>
                  <select
                    className="select"
                    value={form.verdict}
                    onChange={(e) => setForm({ ...form, verdict: e.target.value })}
                  >
                    <option value="Selected">Selected</option>
                    <option value="Waitlisted">Waitlisted</option>
                    <option value="In Process">In Process</option>
                    <option value="Rejected">Rejected</option>
                  </select>
                </div>
                <div className="field">
                  <label className="field-label">Difficulty</label>
                  <select
                    className="select"
                    value={form.difficulty}
                    onChange={(e) => setForm({ ...form, difficulty: e.target.value })}
                  >
                    <option value="Easy">Easy</option>
                    <option value="Medium">Medium</option>
                    <option value="Hard">Hard</option>
                  </select>
                </div>
                <div className="field">
                  <label className="field-label">Batch Year</label>
                  <input
                    className="input"
                    type="number"
                    value={form.graduationYear}
                    onChange={(e) => setForm({ ...form, graduationYear: Number(e.target.value) })}
                  />
                </div>
              </div>

              <div className="field">
                <label className="field-label">Rounds Summary</label>
                <textarea
                  className="textarea"
                  rows={3}
                  required
                  placeholder="Describe OA, Technical rounds, and HR interview..."
                  value={form.roundsSummary}
                  onChange={(e) => setForm({ ...form, roundsSummary: e.target.value })}
                />
              </div>

              <div className="field">
                <label className="field-label">Questions Asked (one per line)</label>
                <textarea
                  className="textarea"
                  rows={3}
                  placeholder={'Two Sum\nExplain BCNF vs 3NF'}
                  value={form.questionsAsked}
                  onChange={(e) => setForm({ ...form, questionsAsked: e.target.value })}
                />
              </div>

              <div className="field">
                <label className="field-label">Tips for Juniors</label>
                <input
                  className="input"
                  placeholder="What worked well for you?"
                  value={form.preparationTips}
                  onChange={(e) => setForm({ ...form, preparationTips: e.target.value })}
                />
              </div>

              <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 10, marginTop: 8 }}>
                <button type="button" className="btn btn-secondary" onClick={() => setShowModal(false)}>
                  Cancel
                </button>
                <button type="submit" className="btn btn-primary">
                  Publish Experience
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
