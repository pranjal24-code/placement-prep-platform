import { useState } from 'react';
import { Save } from 'lucide-react';
import api from '../api/client';
import { useAuth } from '../context/AuthContext';

export default function ProfilePage() {
  const { user, setUser } = useAuth();
  const [form, setForm] = useState({
    name: user?.name || '',
    college: user?.college || '',
    branch: user?.branch || 'CSE',
    graduationYear: user?.graduationYear || 2027,
    cgpa: user?.cgpa ?? 8.0,
    skills: (user?.skills || []).join(', '),
    targetCompanies: (user?.targetCompanies || []).join(', '),
    resumeUrl: user?.resumeUrl || '',
    bio: user?.bio || '',
  });
  const [saved, setSaved] = useState(false);
  const [saving, setSaving] = useState(false);

  async function handleSubmit(e) {
    e.preventDefault();
    setSaving(true);
    setSaved(false);
    try {
      const payload = {
        ...form,
        graduationYear: Number(form.graduationYear),
        cgpa: Number(form.cgpa),
        skills: form.skills
          .split(',')
          .map((s) => s.trim())
          .filter(Boolean),
        targetCompanies: form.targetCompanies
          .split(',')
          .map((s) => s.trim())
          .filter(Boolean),
      };
      const { data } = await api.put('/auth/profile', payload);
      setUser(data.user);
      setSaved(true);
    } finally {
      setSaving(false);
    }
  }

  return (
    <div style={{ maxWidth: 760 }}>
      <div className="page-header">
        <div>
          <h1 className="page-title">Student Placement Profile</h1>
          <p className="page-subtitle">
            Keep your CGPA, branch, and skills up to date for accurate campus drive eligibility.
          </p>
        </div>
      </div>

      {saved && <div className="alert alert-success">Profile updated successfully!</div>}

      <form className="card" onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
        <div className="grid-2">
          <div className="field">
            <label className="field-label">Full Name</label>
            <input
              className="input"
              required
              value={form.name}
              onChange={(e) => setForm({ ...form, name: e.target.value })}
            />
          </div>
          <div className="field">
            <label className="field-label">College / Institute</label>
            <input
              className="input"
              value={form.college}
              onChange={(e) => setForm({ ...form, college: e.target.value })}
            />
          </div>
        </div>

        <div className="grid-3">
          <div className="field">
            <label className="field-label">Branch</label>
            <select
              className="select"
              value={form.branch}
              onChange={(e) => setForm({ ...form, branch: e.target.value })}
            >
              <option value="CSE">CSE</option>
              <option value="IT">IT</option>
              <option value="ECE">ECE</option>
              <option value="EEE">EEE</option>
              <option value="MECH">MECH</option>
            </select>
          </div>
          <div className="field">
            <label className="field-label">Graduation Year</label>
            <input
              className="input"
              type="number"
              value={form.graduationYear}
              onChange={(e) => setForm({ ...form, graduationYear: e.target.value })}
            />
          </div>
          <div className="field">
            <label className="field-label">CGPA (out of 10)</label>
            <input
              className="input"
              type="number"
              step="0.01"
              min="0"
              max="10"
              value={form.cgpa}
              onChange={(e) => setForm({ ...form, cgpa: e.target.value })}
            />
          </div>
        </div>

        <div className="field">
          <label className="field-label">Technical Skills (comma-separated)</label>
          <input
            className="input"
            value={form.skills}
            onChange={(e) => setForm({ ...form, skills: e.target.value })}
          />
        </div>

        <div className="field">
          <label className="field-label">Target Companies (comma-separated)</label>
          <input
            className="input"
            value={form.targetCompanies}
            onChange={(e) => setForm({ ...form, targetCompanies: e.target.value })}
          />
        </div>

        <div className="field">
          <label className="field-label">Resume Link (Google Drive / GitHub / Portfolio)</label>
          <input
            className="input"
            placeholder="https://..."
            value={form.resumeUrl}
            onChange={(e) => setForm({ ...form, resumeUrl: e.target.value })}
          />
        </div>

        <div className="field">
          <label className="field-label">Short Bio / Career Objective</label>
          <textarea
            className="textarea"
            rows={3}
            value={form.bio}
            onChange={(e) => setForm({ ...form, bio: e.target.value })}
          />
        </div>

        <div style={{ display: 'flex', justifyContent: 'flex-end' }}>
          <button type="submit" className="btn btn-primary" disabled={saving}>
            <Save size={15} /> {saving ? 'Saving...' : 'Save Profile'}
          </button>
        </div>
      </form>
    </div>
  );
}
