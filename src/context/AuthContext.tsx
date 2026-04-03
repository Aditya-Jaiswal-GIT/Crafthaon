import React, { createContext, useContext, useState, useEffect } from 'react';
import { authService } from '../services/auth.service';

interface AuthContextType {
  user: any;
  accessToken: string | null;
  isAuthenticated: boolean;
  login: (credentials: any) => Promise<any>;
  logout: () => Promise<void>;
  isTeacher: () => boolean;
  isStudent: () => boolean;
  isAdmin: () => boolean;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [user, setUser] = useState<any>(null);
  const [accessToken, setAccessToken] = useState<string | null>(null);
  const [isAuthenticated, setIsAuthenticated] = useState<boolean>(false);

  useEffect(() => {
    const token = localStorage.getItem('access_token');
    if (!token) return;

    setAccessToken(token);
    authService
      .getMe()
      .then((data) => {
        if (data.success) {
          setUser(data.data);
          localStorage.setItem('user', JSON.stringify(data.data));
          setIsAuthenticated(true);
        }
      })
      .catch(() => {
        localStorage.removeItem('access_token');
        localStorage.removeItem('refresh_token');
        localStorage.removeItem('user');
        setUser(null);
        setAccessToken(null);
        setIsAuthenticated(false);
      });
  }, []);

  const login = async (credentials: any) => {
    const data = await authService.login(credentials);
    if (data.success) {
      const currentUser = authService.getCurrentUser() ?? data.data.user;
      setUser(currentUser);
      setAccessToken(data.data.accessToken);
      setIsAuthenticated(true);
    }
    return data;
  };

  const logout = async () => {
    await authService.logout();
    setUser(null);
    setAccessToken(null);
    setIsAuthenticated(false);
  };

  const isTeacher = () => user?.role === 'TEACHER' || user?.role === 'SCHOOL_ADMIN';
  const isStudent = () => user?.role === 'STUDENT';
  const isAdmin = () => user?.role === 'SUPER_ADMIN' || user?.role === 'SCHOOL_ADMIN';

  return (
    <AuthContext.Provider value={{ user, accessToken, isAuthenticated, login, logout, isTeacher, isStudent, isAdmin }}>
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};
