import { HashRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { Toaster } from 'react-hot-toast';
import { isAuthed, isAdmin } from './services/auth';

// Layouts
import MainLayout  from './layouts/MainLayout';
import AuthLayout  from './layouts/AuthLayout';

// Pages
import Login          from './pages/Login';
import Signup         from './pages/Signup';
import ForgotPassword from './pages/ForgotPassword';
import ResetPassword  from './pages/ResetPassword';
import Dashboard      from './pages/Dashboard';
import CreateTicket   from './pages/CreateTicket';
import AllTickets     from './pages/AllTickets';
import TicketDetails  from './pages/TicketDetails';
import Analytics      from './pages/Analytics';
import Settings       from './pages/Settings';
import UsersList      from './pages/UsersList';

function RequireAuth({ children }) {
  return isAuthed() ? children : <Navigate to="/login" replace />;
}

function RedirectIfAuth({ children }) {
  return isAuthed() ? <Navigate to="/dashboard" replace /> : children;
}

function RequireAdmin({ children }) {
  return isAuthed() && isAdmin() ? children : <Navigate to="/dashboard" replace />;
}

export default function App() {
  return (
    <Router>
      <Routes>
        {/* Public auth routes */}
        <Route path="/login"          element={<RedirectIfAuth><AuthLayout><Login /></AuthLayout></RedirectIfAuth>} />
        <Route path="/signup"         element={<RedirectIfAuth><AuthLayout><Signup /></AuthLayout></RedirectIfAuth>} />
        <Route path="/forgot-password" element={<RedirectIfAuth><AuthLayout><ForgotPassword /></AuthLayout></RedirectIfAuth>} />
        <Route path="/reset-password"  element={<RedirectIfAuth><AuthLayout><ResetPassword /></AuthLayout></RedirectIfAuth>} />

        {/* Protected app routes */}
        <Route path="/" element={<RequireAuth><MainLayout /></RequireAuth>}>
          <Route index element={<Navigate to="/dashboard" replace />} />
          <Route path="dashboard"      element={<Dashboard />} />
          <Route path="create-ticket"  element={<CreateTicket />} />
          <Route path="tickets"        element={<AllTickets />} />
          <Route path="ticket/:id"     element={<TicketDetails />} />
          <Route path="analytics"      element={<RequireAdmin><Analytics /></RequireAdmin>} />
          <Route path="users"          element={<RequireAdmin><UsersList /></RequireAdmin>} />
          <Route path="settings"       element={<Settings />} />
        </Route>

        <Route path="*" element={<Navigate to="/dashboard" replace />} />
      </Routes>

      <Toaster
        position="top-right"
        toastOptions={{
          duration: 4000,
          style: {
            background: '#0f172a',
            color: '#f1f5f9',
            borderRadius: '1rem',
            border: '1px solid rgba(51,65,85,0.8)',
            boxShadow: '0 20px 25px -5px rgba(0,0,0,0.4)',
            fontSize: '13px',
            fontWeight: '600',
          },
          success: { style: { borderColor: 'rgba(16,185,129,0.3)' } },
          error:   { style: { borderColor: 'rgba(239,68,68,0.3)' } },
        }}
      />
    </Router>
  );
}
