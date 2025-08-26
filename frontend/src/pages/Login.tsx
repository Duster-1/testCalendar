import React, { useState } from 'react';
import { api } from '../api';
import { useAuth } from '../auth/useAuth';

export default function Login() {
  const { setToken } = useAuth();
  const [email, setEmail] = useState(''); const [password, setPassword] = useState('');

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    const { data } = await api.post('/auth/login', { email, password });
    setToken(data.token);
  };

  const loginWithGoogle = () => {
    window.location.href = 'http://localhost:3001/auth/google/login';
  };

  return (
    <div>
      <form onSubmit={submit}>
        <h3>Login</h3>
        <input placeholder="email" value={email} onChange={e=>setEmail(e.target.value)} />
        <input placeholder="password" type="password" value={password} onChange={e=>setPassword(e.target.value)} />
        <button>Login</button>
      </form>
      <hr/>
      <button onClick={loginWithGoogle}>Login with Google</button>
    </div>
  );
}
