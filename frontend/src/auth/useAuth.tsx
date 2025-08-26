import React, { createContext, useContext, useEffect, useState } from 'react';
import { api } from '../api';

type AuthCtx = {
  token: string | null;
  user: { id: number; email: string } | null;
  setToken: (t: string | null) => void;
};

const Ctx = createContext<AuthCtx>({ token: null, user: null, setToken: () => {} });

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [token, setToken] = useState<string | null>(() => localStorage.getItem('token'));
  const [user, setUser] = useState<{ id: number; email: string } | null>(null);

  useEffect(() => {
    if (token) {
      localStorage.setItem('token', token);
      api.defaults.headers.common.Authorization = `Bearer ${token}`;
      // дешево: user можна брати з payload або тягнути /me (не робимо /me для стислості)
      const payload = JSON.parse(atob(token.split('.')[1]));
      setUser({ id: payload.sub, email: payload.email });
    } else {
      localStorage.removeItem('token');
      delete api.defaults.headers.common.Authorization;
      setUser(null);
    }
  }, [token]);

  return <Ctx.Provider value={{ token, user, setToken }}>{children}</Ctx.Provider>;
}

export const useAuth = () => useContext(Ctx);
