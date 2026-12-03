import { useEffect, useState } from 'react';
import { Calendar, CheckCircle2, ExternalLink, MapPin, ShieldAlert, X } from 'lucide-react';
import api from '../api/client';
import { useAuth } from '../context/AuthContext';

const DRIVE_STAGES = ['', 'Interested', 'Applied', 'Shortlisted', 'Interviewing', 'Selected', 'Rejected'];

export default function CompanyDrivesPage() {
  const { user } = useAuth();
  const [companies, setCompanies] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selectedCompany, setSelectedCompany] = useState(null);

  useEffect(() => {
    api
      .get('/companies')
      .then((res) => setCompanies(res.data.companies))
      .finally(() => setLoading(false));
  }, []);

  async function updateTracking(companyId, status) {
    const { data } = await api.put(`/companies/${companyId}/track`, { status });
    setCompanies((prev) =>
      prev.map((c) =>
        c._id === companyId ? { ...c, applicationStatus: data.applicationStatus } : c
      )
    );
  }

  return (
    <div>
      <div className="page-header">
        <div>
          <h1 className="page-title">Campus Drives & Company Prep</h1>
          <p className="page-subtitle">
            Eligibility checked automatically against your profile ({user?.branch}, CGPA {user?.cgpa}).
          </p>
        </div>
      </div>

      {loading ? (
        <div className="card">Loading campus drives...</div>
      ) : (
        <div className="grid-2">
          {companies.map((c) => (
            <div key={c._id} className="card" style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', gap: 10 }}>
                <div>
                  <h2 style={{ fontSize: '1.18rem', fontWeight: 700 }}>{c.name}</h2>
                  <div style={{ color: 'var(--text-secondary)', fontSize: '0.9rem' }}>{c.role}</div>
                </div>
                <span className="badge badge-primary" style={{ fontSize: '0.84rem' }}>
                  {c.ctc}
                </span>
              </div>

              <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8, fontSize: '0.82rem' }}>
                <span className={`badge ${c.isEligible ? 'badge-success' : 'badge-danger'}`}>
                  {c.isEligible ? <CheckCircle2 size={13} /> : <ShieldAlert size={13} />}
                  {c.isEligible ? 'Eligible' : `Requires CGPA ${c.minCgpa}+ (${c.eligibleBranches.join(', ')})`}
                </span>
                <span className="badge badge-neutral">
                  <Calendar size={12} /> Drive: {c.driveDate}
                </span>
                <span className="badge badge-neutral">
                  <MapPin size={12} /> {c.location}
                </span>
              </div>

              <div>
                <div style={{ fontSize: '0.78rem', fontWeight: 600, color: 'var(--text-muted)', marginBottom: 6 }}>
                  KEY SYLLABUS TOPICS
                </div>
                <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6 }}>
                  {(c.syllabus || []).map((s) => (
                    <span key={s} className="badge badge-neutral">
                      {s}
                    </span>
                  ))}
                </div>
              </div>

              <div
                style={{
                  display: 'flex',
                  justifyContent: 'space-between',
                  alignItems: 'center',
                  gap: 10,
                  paddingTop: 12,
                  borderTop: '1px solid var(--border-color)',
                  marginTop: 'auto',
                }}
              >
                <select
                  className="select"
                  style={{ width: 175, padding: '7px 10px', fontSize: '0.85rem' }}
                  value={c.applicationStatus || ''}
                  onChange={(e) => updateTracking(c._id, e.target.value)}
                >
                  <option value="">Track Application...</option>
                  {DRIVE_STAGES.filter(Boolean).map((st) => (
                    <option key={st} value={st}>
                      Status: {st}
                    </option>
                  ))}
                </select>

                <button
                  type="button"
                  className="btn btn-secondary btn-sm"
                  onClick={() => setSelectedCompany(c)}
                >
                  Hiring Rounds & Tips
                </button>
              </div>
            </div>
          ))}
        </div>
      )}

      {selectedCompany && (
        <div className="modal-backdrop" onClick={() => setSelectedCompany(null)}>
          <div className="modal-card" onClick={(e) => e.stopPropagation()}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <div>
                <h2 style={{ fontSize: '1.3rem', fontWeight: 700 }}>
                  {selectedCompany.name} — {selectedCompany.role}
                </h2>
                <p style={{ color: 'var(--text-secondary)', fontSize: '0.88rem' }}>
                  CTC: {selectedCompany.ctc} • Min CGPA: {selectedCompany.minCgpa} • Branches:{' '}
                  {selectedCompany.eligibleBranches.join(', ')}
                </p>
              </div>
              <button type="button" className="btn btn-ghost btn-sm" onClick={() => setSelectedCompany(null)}>
                <X size={18} />
              </button>
            </div>

            <div style={{ marginTop: 18 }}>
              <h3 style={{ fontSize: '0.96rem', fontWeight: 700, marginBottom: 10 }}>Selection Rounds</h3>
              <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
                {(selectedCompany.hiringRounds || []).map((r, i) => (
                  <div
                    key={i}
                    style={{
                      padding: 12,
                      borderRadius: 10,
                      border: '1px solid var(--border-color)',
                      background: '#f8fafc',
                    }}
                  >
                    <div style={{ fontWeight: 600, fontSize: '0.92rem' }}>
                      {i + 1}. {r.roundName}
                    </div>
                    <div style={{ fontSize: '0.86rem', color: 'var(--text-secondary)', marginTop: 3 }}>
                      {r.description}
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {selectedCompany.tips?.length > 0 && (
              <div style={{ marginTop: 18 }}>
                <h3 style={{ fontSize: '0.96rem', fontWeight: 700, marginBottom: 8 }}>Preparation Tips</h3>
                <ul style={{ paddingLeft: 18, color: 'var(--text-secondary)', fontSize: '0.9rem' }}>
                  {selectedCompany.tips.map((tip, idx) => (
                    <li key={idx} style={{ marginBottom: 5 }}>
                      {tip}
                    </li>
                  ))}
                </ul>
              </div>
            )}

            <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 10, marginTop: 20 }}>
              {selectedCompany.website && (
                <a
                  href={selectedCompany.website}
                  target="_blank"
                  rel="noreferrer"
                  className="btn btn-secondary"
                >
                  <ExternalLink size={15} /> Careers Site
                </a>
              )}
              <button type="button" className="btn btn-primary" onClick={() => setSelectedCompany(null)}>
                Close
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
