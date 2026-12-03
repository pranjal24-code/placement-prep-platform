import { useState } from 'react';
import { NavLink, Outlet } from 'react-router-dom';
import {
  LayoutDashboard,
  Code2,
  ClipboardCheck,
  Building2,
  MessageSquareText,
  BookOpenCheck,
  UserCircle,
  ShieldCheck,
  LogOut,
  Menu,
  Flame,
  GraduationCap,
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';

export default function Layout() {
  const { user, logout } = useAuth();
  const [sidebarOpen, setSidebarOpen] = useState(false);

  const navItems = [
    { to: '/', label: 'Dashboard', icon: LayoutDashboard, end: true },
    { to: '/dsa', label: 'DSA Practice Sheet', icon: Code2 },
    { to: '/tests', label: 'Mock Tests & Quizzes', icon: ClipboardCheck },
    { to: '/drives', label: 'Campus Drives & Companies', icon: Building2 },
    { to: '/experiences', label: 'Interview Experiences', icon: MessageSquareText },
    { to: '/hr-prep', label: 'HR & Roadmap Prep', icon: BookOpenCheck },
    { to: '/profile', label: 'My Profile', icon: UserCircle },
  ];

  if (user?.role === 'admin') {
    navItems.push({ to: '/admin', label: 'Placement Cell Admin', icon: ShieldCheck });
  }

  return (
    <div className="app-shell">
      <aside className={`sidebar ${sidebarOpen ? 'open' : ''}`}>
        <div className="brand">
          <div className="brand-icon">
            <GraduationCap size={20} />
          </div>
          <div>
            <div className="brand-title">PrepCampus</div>
            <div className="brand-sub">Placement Readiness Hub</div>
          </div>
        </div>

        <nav className="nav-list">
          {navItems.map(({ to, label, icon: Icon, end }) => (
            <NavLink
              key={to}
              to={to}
              end={end}
              className={({ isActive }) => `nav-link ${isActive ? 'active' : ''}`}
              onClick={() => setSidebarOpen(false)}
            >
              <Icon size={18} />
              <span>{label}</span>
            </NavLink>
          ))}
        </nav>

        <div className="sidebar-footer">
          <div className="user-chip">
            <div style={{ minWidth: 0 }}>
              <div
                style={{
                  fontWeight: 600,
                  fontSize: '0.88rem',
                  color: '#fff',
                  whiteSpace: 'nowrap',
                  overflow: 'hidden',
                  textOverflow: 'ellipsis',
                }}
              >
                {user?.name}
              </div>
              <div style={{ fontSize: '0.75rem', color: '#94a3b8' }}>
                {user?.branch} • CGPA {user?.cgpa ?? '-'}
              </div>
            </div>
            <span className="badge badge-primary" style={{ textTransform: 'capitalize' }}>
              {user?.role}
            </span>
          </div>
          <button
            type="button"
            className="btn btn-secondary btn-sm"
            style={{ width: '100%', background: '#1e293b', color: '#e2e8f0', borderColor: '#334155' }}
            onClick={logout}
          >
            <LogOut size={15} />
            Sign Out
          </button>
        </div>
      </aside>

      <div className="main-area">
        <header className="topbar">
          <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
            <button
              type="button"
              className="mobile-menu-btn"
              onClick={() => setSidebarOpen((v) => !v)}
              aria-label="Toggle Menu"
            >
              <Menu size={20} />
            </button>
            <span style={{ fontSize: '0.9rem', color: 'var(--text-secondary)', fontWeight: 500 }}>
              {user?.college || 'College Placement Portal'} • Class of {user?.graduationYear || 2027}
            </span>
          </div>

          <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
            <span className="badge badge-warning">
              <Flame size={14} />
              {user?.streakDays || 1} day streak
            </span>
          </div>
        </header>

        <main className="page-content">
          <Outlet />
        </main>
      </div>
    </div>
  );
}
