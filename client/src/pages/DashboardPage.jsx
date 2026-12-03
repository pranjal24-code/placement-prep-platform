import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  Target,
  Code2,
  ClipboardCheck,
  Building2,
  ArrowRight,
  Award,
  Calendar,
} from 'lucide-react';
import api from '../api/client';
import { useAuth } from '../context/AuthContext';

export default function DashboardPage() {
  const { user } = useAuth();
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api
      .get('/auth/dashboard')
      .then((res) => setData(res.data))
      .finally(() => setLoading(false));
  }, []);

  if (loading) {
    return <div className="card">Loading your placement dashboard...</div>;
  }

  const dsaPercent = data?.dsaStats?.total
    ? Math.round((data.dsaStats.solved / data.dsaStats.total) * 100)
    : 0;

  return (
    <div>
      <div className="page-header">
        <div>
          <h1 className="page-title">Welcome back, {user?.name?.split(' ')[0]}</h1>
          <p className="page-subtitle">
            Track your placement readiness across DSA, mock tests, and upcoming campus drives.
          </p>
        </div>
        <div style={{ display: 'flex', gap: 10 }}>
          <Link to="/dsa" className="btn btn-secondary">
            Practice DSA
          </Link>
          <Link to="/tests" className="btn btn-primary">
            Take Mock Test
          </Link>
        </div>
      </div>

      <div className="grid-4" style={{ marginBottom: 20 }}>
        <div className="card stat-card">
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <span className="stat-label">Readiness Score</span>
            <Target size={18} color="var(--primary)" />
          </div>
          <div className="stat-value">{data?.readinessScore ?? 0}%</div>
          <div className="progress-track">
            <div className="progress-fill" style={{ width: `${data?.readinessScore ?? 0}%` }} />
          </div>
        </div>

        <div className="card stat-card">
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <span className="stat-label">DSA Solved</span>
            <Code2 size={18} color="var(--success)" />
          </div>
          <div className="stat-value">
            {data?.dsaStats?.solved ?? 0}
            <span style={{ fontSize: '1rem', fontWeight: 500, color: 'var(--text-muted)' }}>
              {' '}
              / {data?.dsaStats?.total ?? 0}
            </span>
          </div>
          <span style={{ fontSize: '0.82rem', color: 'var(--text-secondary)' }}>
            {dsaPercent}% sheet completion • {data?.dsaStats?.attempted ?? 0} in progress
          </span>
        </div>

        <div className="card stat-card">
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <span className="stat-label">Avg Test Accuracy</span>
            <ClipboardCheck size={18} color="var(--warning)" />
          </div>
          <div className="stat-value">{data?.testStats?.avgAccuracy ?? 0}%</div>
          <span style={{ fontSize: '0.82rem', color: 'var(--text-secondary)' }}>
            Across {data?.testStats?.attemptsCount ?? 0} completed mock tests
          </span>
        </div>

        <div className="card stat-card">
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <span className="stat-label">HR Questions Ready</span>
            <Award size={18} color="#8b5cf6" />
          </div>
          <div className="stat-value">
            {data?.hrStats?.practiced ?? 0}
            <span style={{ fontSize: '1rem', fontWeight: 500, color: 'var(--text-muted)' }}>
              {' '}
              / {data?.hrStats?.target ?? 6}
            </span>
          </div>
          <span style={{ fontSize: '0.82rem', color: 'var(--text-secondary)' }}>
            {data?.experiencesCount ?? 0} peer interview posts available
          </span>
        </div>
      </div>

      <div className="grid-2">
        <div className="card">
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 16 }}>
            <h2 style={{ fontSize: '1.08rem', fontWeight: 700 }}>DSA Topic Mastery</h2>
            <Link to="/dsa" style={{ fontSize: '0.84rem', fontWeight: 600 }}>
              Open Sheet <ArrowRight size={14} style={{ verticalAlign: 'middle' }} />
            </Link>
          </div>

          <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
            {Object.entries(data?.dsaStats?.topicBreakdown || {}).map(([topic, info]) => {
              const pct = info.total ? Math.round((info.solved / info.total) * 100) : 0;
              return (
                <div key={topic}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.86rem', marginBottom: 5 }}>
                    <span style={{ fontWeight: 600 }}>{topic}</span>
                    <span style={{ color: 'var(--text-muted)' }}>
                      {info.solved}/{info.total} solved ({pct}%)
                    </span>
                  </div>
                  <div className="progress-track">
                    <div className="progress-fill" style={{ width: `${pct}%` }} />
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        <div style={{ display: 'flex', flexDirection: 'column', gap: 18 }}>
          <div className="card">
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 14 }}>
              <h2 style={{ fontSize: '1.08rem', fontWeight: 700 }}>Upcoming Campus Drives</h2>
              <Link to="/drives" style={{ fontSize: '0.84rem', fontWeight: 600 }}>
                View All
              </Link>
            </div>

            <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
              {(data?.upcomingDrives || []).map((drive) => (
                <div
                  key={drive._id}
                  style={{
                    display: 'flex',
                    justifyContent: 'space-between',
                    alignItems: 'center',
                    padding: '10px 12px',
                    border: '1px solid var(--border-color)',
                    borderRadius: 10,
                  }}
                >
                  <div>
                    <div style={{ fontWeight: 600, fontSize: '0.94rem' }}>
                      <Building2 size={14} style={{ verticalAlign: 'middle', marginRight: 6 }} />
                      {drive.name} — {drive.role}
                    </div>
                    <div style={{ fontSize: '0.8rem', color: 'var(--text-muted)', marginTop: 2 }}>
                      <Calendar size={12} style={{ verticalAlign: 'middle', marginRight: 4 }} />
                      Drive: {drive.driveDate} • Min CGPA {drive.minCgpa}
                    </div>
                  </div>
                  <span className="badge badge-primary">{drive.ctc}</span>
                </div>
              ))}
            </div>
          </div>

          <div className="card">
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 14 }}>
              <h2 style={{ fontSize: '1.08rem', fontWeight: 700 }}>Recent Mock Test Attempts</h2>
              <Link to="/tests" style={{ fontSize: '0.84rem', fontWeight: 600 }}>
                Attempt More
              </Link>
            </div>

            {data?.testStats?.recentAttempts?.length ? (
              <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
                {data.testStats.recentAttempts.slice(0, 4).map((att) => (
                  <div
                    key={att._id}
                    style={{
                      display: 'flex',
                      justifyContent: 'space-between',
                      alignItems: 'center',
                      padding: '8px 10px',
                      background: '#f8fafc',
                      borderRadius: 8,
                      fontSize: '0.87rem',
                    }}
                  >
                    <div>
                      <div style={{ fontWeight: 600 }}>{att.mockTest?.title || 'Mock Test'}</div>
                      <div style={{ fontSize: '0.78rem', color: 'var(--text-muted)' }}>
                        {att.mockTest?.category}
                      </div>
                    </div>
                    <span
                      className={`badge ${
                        att.accuracy >= 75 ? 'badge-success' : att.accuracy >= 50 ? 'badge-warning' : 'badge-danger'
                      }`}
                    >
                      {att.score}/{att.totalQuestions} ({att.accuracy}%)
                    </span>
                  </div>
                ))}
              </div>
            ) : (
              <p style={{ color: 'var(--text-muted)', fontSize: '0.9rem' }}>
                No mock tests attempted yet. Start with a 15-minute sprint!
              </p>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
