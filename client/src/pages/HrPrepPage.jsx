import { useEffect, useState } from 'react';
import { CheckCircle2, Save } from 'lucide-react';
import api from '../api/client';
import { useAuth } from '../context/AuthContext';

const HR_PROMPTS = [
  {
    id: 'hr-1',
    question: 'Tell me about yourself and walk me through your resume.',
    framework: 'Present (degree/projects) -> Past (internships/achievements) -> Future (why this role).',
  },
  {
    id: 'hr-2',
    question: 'Describe a challenging bug or conflict in a team project and how you resolved it.',
    framework: 'Use STAR: Situation, Task, Action (your specific steps), Result (quantified outcome).',
  },
  {
    id: 'hr-3',
    question: 'Why do you want to join our company and this specific engineering role?',
    framework: 'Connect company products/engineering culture to your skills and career growth.',
  },
  {
    id: 'hr-4',
    question: 'Tell me about a time you failed or missed a deadline. What did you learn?',
    framework: 'Own the mistake honestly, highlight corrective steps, and share the new habit built.',
  },
  {
    id: 'hr-5',
    question: 'Explain your favorite full-stack or academic project architecture.',
    framework: 'Problem statement -> Tech stack choices -> Database schema -> Tradeoffs & scaling.',
  },
  {
    id: 'hr-6',
    question: 'Where do you see yourself in the next 2-3 years, and what are your strengths?',
    framework: 'Emphasize depth in software engineering, ownership, and continuous learning.',
  },
];

export default function HrPrepPage() {
  const { user, refreshUser } = useAuth();
  const [drafts, setDrafts] = useState({});
  const [practicedMap, setPracticedMap] = useState({});
  const [savingId, setSavingId] = useState('');
  const [message, setMessage] = useState('');

  useEffect(() => {
    const nextDrafts = {};
    const nextPracticed = {};
    for (const item of user?.hrResponses || []) {
      nextDrafts[item.questionId] = item.draftAnswer || '';
      nextPracticed[item.questionId] = Boolean(item.practiced);
    }
    setDrafts(nextDrafts);
    setPracticedMap(nextPracticed);
  }, [user]);

  async function saveResponse(prompt, togglePracticed = null) {
    setSavingId(prompt.id);
    setMessage('');
    try {
      const practiced =
        togglePracticed !== null ? togglePracticed : Boolean(practicedMap[prompt.id]);
      await api.put('/auth/hr-prep', {
        questionId: prompt.id,
        question: prompt.question,
        draftAnswer: drafts[prompt.id] || '',
        practiced,
      });
      setPracticedMap((prev) => ({ ...prev, [prompt.id]: practiced }));
      await refreshUser();
      setMessage('Saved your HR prep answer!');
    } finally {
      setSavingId('');
    }
  }

  return (
    <div>
      <div className="page-header">
        <div>
          <h1 className="page-title">HR & Behavioral Prep (STAR Workspace)</h1>
          <p className="page-subtitle">
            Draft crisp, structured answers for behavioral & managerial rounds and mark them ready.
          </p>
        </div>
      </div>

      {message && <div className="alert alert-success">{message}</div>}

      <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
        {HR_PROMPTS.map((item, idx) => {
          const isReady = Boolean(practicedMap[item.id]);
          return (
            <div key={item.id} className="card">
              <div style={{ display: 'flex', justifyContent: 'space-between', flexWrap: 'wrap', gap: 10 }}>
                <h2 style={{ fontSize: '1.05rem', fontWeight: 700 }}>
                  {idx + 1}. {item.question}
                </h2>
                <button
                  type="button"
                  className={`btn btn-sm ${isReady ? 'btn-primary' : 'btn-secondary'}`}
                  onClick={() => saveResponse(item, !isReady)}
                >
                  <CheckCircle2 size={14} />
                  {isReady ? 'Marked Practiced' : 'Mark as Practiced'}
                </button>
              </div>

              <p style={{ fontSize: '0.85rem', color: 'var(--text-muted)', margin: '6px 0 12px' }}>
                <strong>Framework tip:</strong> {item.framework}
              </p>

              <textarea
                className="textarea"
                rows={3}
                placeholder="Draft your talking points here..."
                value={drafts[item.id] || ''}
                onChange={(e) => setDrafts((prev) => ({ ...prev, [item.id]: e.target.value }))}
              />

              <div style={{ display: 'flex', justifyContent: 'flex-end', marginTop: 10 }}>
                <button
                  type="button"
                  className="btn btn-secondary btn-sm"
                  disabled={savingId === item.id}
                  onClick={() => saveResponse(item)}
                >
                  <Save size={14} />
                  {savingId === item.id ? 'Saving...' : 'Save Draft'}
                </button>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
