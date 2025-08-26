import React, { useState } from 'react';
import { api } from '../api';
import { useAuth } from '../auth/useAuth';

export default function Register() {
  const { setToken } = useAuth();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');

  // Тип для події форми
  const submit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    try {
      const { data } = await api.post('/auth/register', { email, password });
      setToken(data.token);
    } catch (err) {
      console.error('Registration failed', err);
    }
  };

  return (
    <form onSubmit={submit}>
      <h3>Register</h3>
      <input
        placeholder="email"
        value={email}
        onChange={(e) => setEmail(e.target.value)}
      />
      <input
        placeholder="password"
        type="password"
        value={password}
        onChange={(e) => setPassword(e.target.value)}
      />
      <button type="submit">Sign up</button>
    </form>
  );
}
