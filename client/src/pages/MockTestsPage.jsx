import { useEffect, useState } from 'react';
import { CheckCircle2, Clock, Play, RotateCcw, XCircle } from 'lucide-react';
import api from '../api/client';

export default function MockTestsPage() {
  const [tests, setTests] = useState([]);
  const [attempts, setAttempts] = useState([]);
  const [tab, setTab] = useState('catalog');
  const [category, setCategory] = useState('All');
  const [activeTest, setActiveTest] = useState(null);
  const [answers, setAnswers] = useState([]);
  const [currentQ, setCurrentQ] = useState(0);
  const [secondsLeft, setSecondsLeft] = useState(0);
  const [result, setResult] = useState(null);
  const [submitting, setSubmitting] = useState(false);

  async function loadData() {
    const [testsRes, attRes] = await Promise.all([api.get('/tests'), api.get('/tests/attempts/me')]);
    setTests(testsRes.data.tests);
    setAttempts(attRes.data.attempts);
  }

  useEffect(() => {
    loadData();
  }, []);

  useEffect(() => {
    if (!activeTest || result) return undefined;
    if (secondsLeft <= 0) {
      handleSubmitTest();
      return undefined;
    }
    const timer = setInterval(() => setSecondsLeft((s) => s - 1), 1000);
    return () => clearInterval(timer);
  }, [activeTest, result, secondsLeft]);

  async function startTest(testId) {
    const { data } = await api.get(`/tests/${testId}`);
    setActiveTest(data.test);
    setAnswers(new Array(data.test.questions.length).fill(-1));
    setCurrentQ(0);
    setSecondsLeft(data.test.durationMinutes * 60);
    setResult(null);
  }

  async function handleSubmitTest() {
    if (!activeTest || submitting) return;
    setSubmitting(true);
    try {
      const totalSeconds = activeTest.durationMinutes * 60;
      const timeTakenSeconds = Math.max(1, totalSeconds - secondsLeft);
      const { data } = await api.post(`/tests/${activeTest._id}/submit`, {
        answers,
        timeTakenSeconds,
      });
      setResult(data);
      loadData();
    } finally {
      setSubmitting(false);
    }
  }

  function formatTime(secs) {
    const m = Math.floor(secs / 60);
    const s = secs % 60;
    return `${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
  }

  if (activeTest && !result) {
    const q = activeTest.questions[currentQ];
    return (
      <div>
        <div className="page-header">
          <div>
            <h1 className="page-title">{activeTest.title}</h1>
            <p className="page-subtitle">
              Question {currentQ + 1} of {activeTest.questions.length} • {q.topicTag}
            </p>
          </div>
          <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
            <span className={`badge ${secondsLeft < 60 ? 'badge-danger' : 'badge-primary'}`}>
              <Clock size={14} /> {formatTime(secondsLeft)}
            </span>
            <button type="button" className="btn btn-secondary btn-sm" onClick={() => setActiveTest(null)}>
              Exit Test
            </button>
          </div>
        </div>

        <div className="grid-2" style={{ gridTemplateColumns: '2fr 1fr', alignItems: 'start' }}>
          <div className="card">
            <div style={{ fontSize: '1.08rem', fontWeight: 600, marginBottom: 18 }}>
              Q{currentQ + 1}. {q.prompt}
            </div>

            <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
              {q.options.map((opt, idx) => {
                const selected = answers[currentQ] === idx;
                return (
                  <button
                    key={idx}
                    type="button"
                    onClick={() => {
                      const next = [...answers];
                      next[currentQ] = idx;
                      setAnswers(next);
                    }}
                    style={{
                      textAlign: 'left',
                      padding: '12px 14px',
                      borderRadius: 10,
                      border: selected ? '2px solid var(--primary)' : '1px solid var(--border-color)',
                      background: selected ? 'var(--primary-soft)' : '#fff',
                      cursor: 'pointer',
                      fontWeight: selected ? 600 : 400,
                    }}
                  >
                    <span style={{ marginRight: 10, color: 'var(--text-muted)' }}>
                      {String.fromCharCode(65 + idx)}.
                    </span>
                    {opt}
                  </button>
                );
              })}
            </div>

            <div style={{ display: 'flex', justifyContent: 'space-between', marginTop: 22 }}>
              <button
                type="button"
                className="btn btn-secondary"
                disabled={currentQ === 0}
                onClick={() => setCurrentQ((i) => i - 1)}
              >
                Previous
              </button>

              {currentQ < activeTest.questions.length - 1 ? (
                <button
                  type="button"
                  className="btn btn-primary"
                  onClick={() => setCurrentQ((i) => i + 1)}
                >
                  Next Question
                </button>
              ) : (
                <button
                  type="button"
                  className="btn btn-primary"
                  disabled={submitting}
                  onClick={handleSubmitTest}
                >
                  {submitting ? 'Grading...' : 'Submit Mock Test'}
                </button>
              )}
            </div>
          </div>

          <div className="card">
            <h3 style={{ fontSize: '0.95rem', fontWeight: 700, marginBottom: 12 }}>Question Navigator</h3>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(5, 1fr)', gap: 8 }}>
              {activeTest.questions.map((_, idx) => {
                const answered = answers[idx] !== -1;
                const isCurr = idx === currentQ;
                return (
                  <button
                    key={idx}
                    type="button"
                    onClick={() => setCurrentQ(idx)}
                    style={{
                      padding: '8px 0',
                      borderRadius: 8,
                      border: isCurr ? '2px solid var(--primary)' : '1px solid var(--border-color)',
                      background: answered ? 'var(--primary)' : '#fff',
                      color: answered ? '#fff' : 'var(--text-primary)',
                      fontWeight: 600,
                      cursor: 'pointer',
                    }}
                  >
                    {idx + 1}
                  </button>
                );
              })}
            </div>
            <div style={{ marginTop: 16, fontSize: '0.82rem', color: 'var(--text-muted)' }}>
              Answered: {answers.filter((a) => a !== -1).length} / {activeTest.questions.length}
            </div>
            <button
              type="button"
              className="btn btn-primary"
              style={{ width: '100%', marginTop: 14 }}
              disabled={submitting}
              onClick={handleSubmitTest}
            >
              Finish & Submit
            </button>
          </div>
        </div>
      </div>
    );
  }

  if (activeTest && result) {
    return (
      <div>
        <div className="page-header">
          <div>
            <h1 className="page-title">Test Results: {activeTest.title}</h1>
            <p className="page-subtitle">
              Score: {result.score} / {result.totalQuestions} • Accuracy: {result.accuracy}%
            </p>
          </div>
          <div style={{ display: 'flex', gap: 10 }}>
            <button type="button" className="btn btn-secondary" onClick={() => startTest(activeTest._id)}>
              <RotateCcw size={15} /> Retake Test
            </button>
            <button
              type="button"
              className="btn btn-primary"
              onClick={() => {
                setActiveTest(null);
                setResult(null);
              }}
            >
              Back to Tests
            </button>
          </div>
        </div>

        <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
          {result.review.map((item, idx) => (
            <div key={item.questionId || idx} className="card">
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 8 }}>
                <span className="badge badge-neutral">{item.topicTag}</span>
                {item.isCorrect ? (
                  <span className="badge badge-success">
                    <CheckCircle2 size={14} /> Correct
                  </span>
                ) : (
                  <span className="badge badge-danger">
                    <XCircle size={14} /> Incorrect
                  </span>
                )}
              </div>
              <div style={{ fontWeight: 600, marginBottom: 10 }}>
                Q{idx + 1}. {item.prompt}
              </div>
              <div style={{ fontSize: '0.88rem', marginBottom: 8 }}>
                <strong>Your answer:</strong>{' '}
                {item.selectedIndex >= 0 ? item.options[item.selectedIndex] : 'Not answered'} |{' '}
                <strong>Correct answer:</strong> {item.options[item.correctIndex]}
              </div>
              <div
                style={{
                  fontSize: '0.87rem',
                  color: 'var(--text-secondary)',
                  background: '#f8fafc',
                  padding: '10px 12px',
                  borderRadius: 8,
                }}
              >
                <strong>Explanation:</strong> {item.explanation}
              </div>
            </div>
          ))}
        </div>
      </div>
    );
  }

  const filteredTests =
    category === 'All' ? tests : tests.filter((t) => t.category === category);

  return (
    <div>
      <div className="page-header">
        <div>
          <h1 className="page-title">Aptitude & Core CS Mock Tests</h1>
          <p className="page-subtitle">
            Timed assessments simulating campus online rounds with instant explanations.
          </p>
        </div>
        <div style={{ display: 'flex', gap: 8 }}>
          <button
            type="button"
            className={`btn ${tab === 'catalog' ? 'btn-primary' : 'btn-secondary'}`}
            onClick={() => setTab('catalog')}
          >
            Available Tests
          </button>
          <button
            type="button"
            className={`btn ${tab === 'history' ? 'btn-primary' : 'btn-secondary'}`}
            onClick={() => setTab('history')}
          >
            Attempt History ({attempts.length})
          </button>
        </div>
      </div>

      {tab === 'catalog' ? (
        <>
          <div className="filters-bar">
            {[
              'All',
              'Quantitative Aptitude',
              'Core CS (OS/DBMS/CN)',
              'Full-Stack & MERN',
              'Logical Reasoning',
            ].map((cat) => (
              <button
                key={cat}
                type="button"
                className={`btn btn-sm ${category === cat ? 'btn-primary' : 'btn-secondary'}`}
                onClick={() => setCategory(cat)}
              >
                {cat}
              </button>
            ))}
          </div>

          <div className="grid-2">
            {filteredTests.map((t) => (
              <div key={t._id} className="card" style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                  <span className="badge badge-primary">{t.category}</span>
                  <span className="badge badge-neutral">{t.difficulty}</span>
                </div>
                <h2 style={{ fontSize: '1.12rem', fontWeight: 700 }}>{t.title}</h2>
                <p style={{ fontSize: '0.9rem', color: 'var(--text-secondary)', flex: 1 }}>
                  {t.description}
                </p>
                <div
                  style={{
                    display: 'flex',
                    justifyContent: 'space-between',
                    alignItems: 'center',
                    paddingTop: 12,
                    borderTop: '1px solid var(--border-color)',
                  }}
                >
                  <span style={{ fontSize: '0.84rem', color: 'var(--text-muted)' }}>
                    {t.questionCount} questions • {t.durationMinutes} mins
                  </span>
                  <button type="button" className="btn btn-primary btn-sm" onClick={() => startTest(t._id)}>
                    <Play size={14} /> Start Test
                  </button>
                </div>
              </div>
            ))}
          </div>
        </>
      ) : (
        <div className="card" style={{ padding: 0 }}>
          <div className="table-wrap">
            <table className="table">
              <thead>
                <tr>
                  <th>Mock Test</th>
                  <th>Category</th>
                  <th>Score</th>
                  <th>Accuracy</th>
                  <th>Time Taken</th>
                  <th>Date</th>
                </tr>
              </thead>
              <tbody>
                {attempts.map((a) => (
                  <tr key={a._id}>
                    <td style={{ fontWeight: 600 }}>{a.mockTest?.title || 'Mock Test'}</td>
                    <td>{a.mockTest?.category || '-'}</td>
                    <td>
                      {a.score} / {a.totalQuestions}
                    </td>
                    <td>
                      <span
                        className={`badge ${
                          a.accuracy >= 75 ? 'badge-success' : a.accuracy >= 50 ? 'badge-warning' : 'badge-danger'
                        }`}
                      >
                        {a.accuracy}%
                      </span>
                    </td>
                    <td>{Math.round((a.timeTakenSeconds || 0) / 60)} min</td>
                    <td>{new Date(a.createdAt).toLocaleDateString()}</td>
                  </tr>
                ))}
                {!attempts.length && (
                  <tr>
                    <td colSpan={6} style={{ textAlign: 'center', padding: 26, color: 'var(--text-muted)' }}>
                      You haven’t submitted any mock tests yet.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
}
