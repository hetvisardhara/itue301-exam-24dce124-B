import { createContext, useContext, useState } from 'react';

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const saved = JSON.parse(localStorage.getItem('auth') || 'null');
  const [auth, setAuth] = useState(saved || { customer: null, token: null, role: null });

  const login = (customer, token) => {
    const next = { customer, token, role: customer.role };
    setAuth(next);
    localStorage.setItem('auth', JSON.stringify(next));
  };

  const logout = () => {
    setAuth({ customer: null, token: null, role: null });
    localStorage.removeItem('auth');
  };

  return (
    <AuthContext.Provider value={{ ...auth, login, logout }}>
      {children}
    </AuthContext.Provider>
  );
}

export const useAuth = () => useContext(AuthContext);
