import { useCallback, useEffect, useMemo, useState, type ReactNode } from 'react';
import toast from 'react-hot-toast';
import { useNavigate } from 'react-router';
import { setUnauthorizedHandler } from '../services/api';
import * as authService from '../services/authService';
import type { LoginInput, SignupInput, User } from '../types/auth';
import { AuthContext, type AuthContextValue, type AuthStatus } from './authContextValue';

const SESSION_EXPIRED_MESSAGE = 'Your session expired. Please log in again.';

interface AuthProviderProps {
  children: ReactNode;
}

export function AuthProvider({ children }: AuthProviderProps) {
  const [user, setUser] = useState<User | null>(null);
  const [status, setStatus] = useState<AuthStatus>('loading');
  const navigate = useNavigate();

  useEffect(() => {
    let active = true;

    authService
      .me()
      .then((currentUser) => {
        if (active) {
          setUser(currentUser);
          setStatus('authenticated');
        }
      })
      .catch(() => {
        if (active) {
          setUser(null);
          setStatus('unauthenticated');
        }
      });

    return () => {
      active = false;
    };
  }, []);

  useEffect(() => {
    setUnauthorizedHandler(() => {
      setUser(null);
      setStatus('unauthenticated');
      toast.error(SESSION_EXPIRED_MESSAGE);
      navigate('/login', { replace: true });
    });

    return () => setUnauthorizedHandler(() => undefined);
  }, [navigate]);

  const login = useCallback(async (input: LoginInput): Promise<void> => {
    const currentUser = await authService.login(input);
    setUser(currentUser);
    setStatus('authenticated');
  }, []);

  const signup = useCallback(async (input: SignupInput): Promise<void> => {
    const currentUser = await authService.signup(input);
    setUser(currentUser);
    setStatus('authenticated');
  }, []);

  const logout = useCallback(async (): Promise<void> => {
    try {
      await authService.logout();
    } finally {
      setUser(null);
      setStatus('unauthenticated');
      navigate('/login', { replace: true });
    }
  }, [navigate]);

  const value = useMemo<AuthContextValue>(
    () => ({ user, status, login, signup, logout }),
    [user, status, login, signup, logout],
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}
