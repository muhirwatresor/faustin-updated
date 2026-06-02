import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider } from './context/AuthContext';
import { ThemeProvider } from './context/ThemeContext';
import { Toaster } from 'react-hot-toast';
import ProtectedRoute from './components/ProtectedRoute';
import Layout from './components/Layout';
import Landing from './pages/Landing';
import About from './pages/About';
import PublicNews from './pages/PublicNews';
import Login from './pages/Login';
import Register from './pages/Register';
import Dashboard from './pages/Dashboard';
import Cases from './pages/Cases';
import CreateCase from './pages/CreateCase';
import CaseDetail from './pages/CaseDetail';
import Hearings from './pages/Hearings';
import ScheduleHearing from './pages/ScheduleHearing';
import Courts from './pages/Courts';
import CreateCourt from './pages/CreateCourt';
import Users from './pages/Users';
import Documents from './pages/Documents';
import Settings from './pages/Settings';
import Profile from './pages/Profile';
import News from './pages/News';

export default function App() {
  return (
    <BrowserRouter>
      <ThemeProvider>
        <AuthProvider>
          <Toaster position="top-center" toastOptions={{
            duration: 3000,
            style: { background: '#1e293b', color: '#fff', borderRadius: '12px', fontSize: '14px' },
            success: { iconTheme: { primary: '#10b981', secondary: '#fff' } },
            error: { iconTheme: { primary: '#ef4444', secondary: '#fff' } },
          }} />
          <Routes>
            <Route path="/" element={<Landing />} />
            <Route path="/about" element={<About />} />
            <Route path="/news" element={<PublicNews />} />
            <Route path="/login" element={<Login />} />
            <Route path="/register" element={<Register />} />
            <Route path="/app" element={<ProtectedRoute><Layout /></ProtectedRoute>}>
              <Route index element={<Navigate to="/app/dashboard" replace />} />
              <Route path="dashboard" element={<Dashboard />} />
              <Route path="cases" element={<Cases />} />
              <Route path="cases/create" element={<CreateCase />} />
              <Route path="cases/:id" element={<CaseDetail />} />
              <Route path="hearings" element={<Hearings />} />
              <Route path="hearings/schedule" element={<ScheduleHearing />} />
              <Route path="courts" element={<Courts />} />
              <Route path="courts/create" element={<ProtectedRoute adminOnly><CreateCourt /></ProtectedRoute>} />
              <Route path="news" element={<ProtectedRoute adminOnly><News /></ProtectedRoute>} />
              <Route path="users" element={<ProtectedRoute adminOnly><Users /></ProtectedRoute>} />
              <Route path="documents" element={<Documents />} />
              <Route path="settings" element={<ProtectedRoute adminOnly><Settings /></ProtectedRoute>} />
              <Route path="profile" element={<Profile />} />
            </Route>
            <Route path="*" element={<Navigate to="/" replace />} />
          </Routes>
        </AuthProvider>
      </ThemeProvider>
    </BrowserRouter>
  );
}
