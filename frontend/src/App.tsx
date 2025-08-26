import React from 'react';
import { useAuth, AuthProvider } from './auth/useAuth';
import Login from './pages/Login';
import Register from './pages/Register';
import Dashboard from './pages/Dashboard';

function AppInner() {
  const { token } = useAuth();
  const path = window.location.pathname;

  if (path === '/register') return <Register />;
  if (!token) return <Login />;
  return <Dashboard />;
}

export default function App() {
  return <AuthProvider><AppInner /></AuthProvider>;
}
