import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom';
import { AuthProvider, useAuth } from './context/AuthContext';
import Layout from './components/Layout';
import AuthPage from './pages/AuthPage';
import DashboardPage from './pages/DashboardPage';
import DsaSheetPage from './pages/DsaSheetPage';
import MockTestsPage from './pages/MockTestsPage';
import CompanyDrivesPage from './pages/CompanyDrivesPage';
import ExperiencesPage from './pages/ExperiencesPage';
import HrPrepPage from './pages/HrPrepPage';
import ProfilePage from './pages/ProfilePage';
import AdminPage from './pages/AdminPage';

function AppRoutes() {
  const { user, loading } = useAuth();

  if (loading) {
    return (
      <div style={{ minHeight: '100vh', display: 'grid', placeItems: 'center', fontWeight: 600 }}>
        Loading PrepCampus...
      </div>
    );
  }

  if (!user) {
    return (
      <Routes>
        <Route path="*" element={<AuthPage />} />
      </Routes>
    );
  }

  return (
    <Routes>
      <Route element={<Layout />}>
        <Route path="/" element={<DashboardPage />} />
        <Route path="/dsa" element={<DsaSheetPage />} />
        <Route path="/tests" element={<MockTestsPage />} />
        <Route path="/drives" element={<CompanyDrivesPage />} />
        <Route path="/experiences" element={<ExperiencesPage />} />
        <Route path="/hr-prep" element={<HrPrepPage />} />
        <Route path="/profile" element={<ProfilePage />} />
        <Route
          path="/admin"
          element={user.role === 'admin' ? <AdminPage /> : <Navigate to="/" replace />}
        />
        <Route path="*" element={<Navigate to="/" replace />} />
      </Route>
    </Routes>
  );
}

export default function App() {
  return (
    <BrowserRouter>
      <AuthProvider>
        <AppRoutes />
      </AuthProvider>
    </BrowserRouter>
  );
}
