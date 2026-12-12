import React from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { Toaster } from 'react-hot-toast';
import { AuthProvider, useAuth } from './context/AuthContext';
import { ThemeProvider } from './context/ThemeContext';
import { Layout } from './components/layout/Layout';

// Pages
import { Login } from './pages/Login';
import { Dashboard } from './pages/Dashboard';
import { Assistant } from './pages/Assistant';
import { Employees } from './pages/Employees';
import { Departments } from './pages/Departments';
import { Sales } from './pages/Sales';
import { Purchase } from './pages/Purchase';
import { HR } from './pages/HR';
import { Accounts } from './pages/Accounts';
import { Operations } from './pages/Operations';
import { Reports } from './pages/Reports';
import { UserManagement } from './pages/UserManagement';

const ProtectedRoute = ({ children, title }) => {
  const { isAuthenticated, loading } = useAuth();

  if (loading) {
    return (
      <div className="min-h-screen bg-slate-950 flex items-center justify-center text-slate-400 text-sm">
        <span className="w-4 h-4 border-2 border-indigo-500 border-t-transparent rounded-full animate-spin mr-2"></span>
        Authenticating enterprise session...
      </div>
    );
  }

  if (!isAuthenticated) {
    return <Navigate to="/login" replace />;
  }

  return <Layout title={title}>{children}</Layout>;
};

export default function App() {
  return (
    <ThemeProvider>
      <AuthProvider>
      <BrowserRouter>
        <Toaster 
          position="top-right" 
          toastOptions={{
            duration: 3500,
            style: {
              background: '#0f172a',
              color: '#f8fafc',
              border: '1px solid #334155',
              fontSize: '13px'
            }
          }}
        />
        <Routes>
          <Route path="/login" element={<Login />} />

          <Route path="/" element={
            <ProtectedRoute title="Dashboard">
              <Dashboard />
            </ProtectedRoute>
          } />

          <Route path="/assistant" element={
            <ProtectedRoute title="AI Assistant">
              <Assistant />
            </ProtectedRoute>
          } />

          <Route path="/employees" element={
            <ProtectedRoute title="Employees">
              <Employees />
            </ProtectedRoute>
          } />

          <Route path="/departments" element={
            <ProtectedRoute title="Departments">
              <Departments />
            </ProtectedRoute>
          } />

          <Route path="/sales" element={
            <ProtectedRoute title="Sales & Revenue">
              <Sales />
            </ProtectedRoute>
          } />

          <Route path="/purchase" element={
            <ProtectedRoute title="Procurement & Purchases">
              <Purchase />
            </ProtectedRoute>
          } />

          <Route path="/hr" element={
            <ProtectedRoute title="Human Resources">
              <HR />
            </ProtectedRoute>
          } />

          <Route path="/accounts" element={
            <ProtectedRoute title="Finance & Accounts">
              <Accounts />
            </ProtectedRoute>
          } />

          <Route path="/operations" element={
            <ProtectedRoute title="Operations & Tasks">
              <Operations />
            </ProtectedRoute>
          } />

          <Route path="/reports" element={
            <ProtectedRoute title="Intelligence & Reports">
              <Reports />
            </ProtectedRoute>
          } />

          <Route path="/users" element={
            <ProtectedRoute title="User Management & RBAC">
              <UserManagement />
            </ProtectedRoute>
          } />

          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </BrowserRouter>
    </AuthProvider>
    </ThemeProvider>
  );
}
