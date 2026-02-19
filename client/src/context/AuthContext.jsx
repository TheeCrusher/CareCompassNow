import { createContext, useContext, useState, useEffect } from 'react';
import { loginUser, registerUser } from '../api';

// React Context lets us share state (the logged-in user) across the entire app
// without passing it as props through every component layer.
const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  // loading = true while we're checking localStorage on first render.
  // This prevents a flash where protected routes briefly redirect before
  // we've confirmed whether a token exists.
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    // On app load, restore session from localStorage if token + user are saved
    const token = localStorage.getItem('token');
    const savedUser = localStorage.getItem('user');
    if (token && savedUser) {
      setUser(JSON.parse(savedUser));
    }
    setLoading(false);
  }, []);

  const login = async (email, password) => {
    const { token, user } = await loginUser({ email, password });
    localStorage.setItem('token', token);
    localStorage.setItem('user', JSON.stringify(user));
    setUser(user);
    return user;
  };

  const register = async (formData) => {
    const { token, user } = await registerUser(formData);
    localStorage.setItem('token', token);
    localStorage.setItem('user', JSON.stringify(user));
    setUser(user);
    return user;
  };

  const logout = () => {
    localStorage.removeItem('token');
    localStorage.removeItem('user');
    setUser(null);
  };

  return (
    <AuthContext.Provider value={{ user, loading, login, register, logout }}>
      {children}
    </AuthContext.Provider>
  );
}

// Custom hook — any component can call useAuth() instead of
// the more verbose useContext(AuthContext)
export const useAuth = () => {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used inside <AuthProvider>');
  return ctx;
};
