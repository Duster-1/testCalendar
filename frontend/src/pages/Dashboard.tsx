import React, { useEffect } from 'react';
import { useAuth } from '../auth/useAuth';
import { api } from '../api';
import BookButton from '../components/BookButton';

export default function Dashboard() {
  const { user } = useAuth();

  // підхопити token з ?token=... після Google Login
  useEffect(() => {
    const p = new URLSearchParams(window.location.search);
    const token = p.get('token');
    if (token) {
      localStorage.setItem('token', token);
      window.location.href = '/';
    }
  }, []);

  const connectGoogle = () => {
    if (!user) return;
    // спрощено: передаємо uid в query (в бою краще підписаний state з бекенду)
    window.location.href = `http://localhost:3001/auth/google/connect?uid=${user.id}`;
  };

  return (
    <div>
      <h2>Dashboard</h2>
      <button onClick={connectGoogle}>Connect Google Calendar</button>
      <div style={{ marginTop: 16 }}>
        <BookButton />
      </div>
    </div>
  );
}
