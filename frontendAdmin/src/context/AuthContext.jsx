import React, { createContext, useContext, useState, useEffect } from 'react';
import API from '../api/api.jsx';

const AuthContext = createContext();

const AUTH_KEY = 'israel_admin_is_logged_in';
const TOKEN_KEY = 'israel_admin_token';

export function AuthProvider({ children }) {
  // Clear any legacy localStorage keys to enforce tab-isolated sessionStorage
  useEffect(() => {
    try {
      localStorage.removeItem(AUTH_KEY);
      localStorage.removeItem(TOKEN_KEY);
    } catch (e) {
      // ignore
    }
  }, []);

  const [isLoggedIn, setIsLoggedIn] = useState(() => {
    return sessionStorage.getItem(AUTH_KEY) === 'true';
  });

  const [token, setToken] = useState(() => {
    return sessionStorage.getItem(TOKEN_KEY) || null;
  });

  const login = async (username, password) => {
    try {
      const response = await API.post('/admin/login', {
        username: username.trim(),
        password: password.trim()
      });

      const data = response.data;

      if (data && data.success) {
        const authToken = data.token || 'admin-session-authenticated-token';
        setIsLoggedIn(true);
        setToken(authToken);
        sessionStorage.setItem(AUTH_KEY, 'true');
        sessionStorage.setItem(TOKEN_KEY, authToken);
        return { success: true, message: data.message };
      } else {
        return { success: false, message: data?.message || 'Invalid admin username or password.' };
      }
    } catch (error) {
      console.warn('Backend API login error:', error.message);
      if (error.response?.data?.message) return { success: false, message: error.response.data.message };
      return { success: false, message: 'Could not connect to authentication server. Please ensure backend is running.' };
    }
  };

  const logout = () => {
    const activeToken = token;
    if (activeToken) {
      API.post('/admin/logout', {}, { headers: { Authorization: `Bearer ${activeToken}` } }).catch(() => {});
    }
    setIsLoggedIn(false);
    setToken(null);
    sessionStorage.removeItem(AUTH_KEY);
    sessionStorage.removeItem(TOKEN_KEY);
    localStorage.removeItem(AUTH_KEY);
    localStorage.removeItem(TOKEN_KEY);
  };

  return (
    <AuthContext.Provider value={{ isLoggedIn, token, login, logout }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
}
