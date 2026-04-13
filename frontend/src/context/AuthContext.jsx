import React, { createContext, useContext, useEffect, useState } from 'react';

const AuthContext = createContext(null);

export const AuthProvider = ({ children }) => {
  const [authState, setAuthState] = useState(() => {
    const stored = localStorage.getItem('cargolink_auth');
    if (stored) {
      try {
        return JSON.parse(stored);
      } catch (e) {
        return { token: null, role: null, name: null };
      }
    }
    return { token: null, role: null, name: null };
  });

  const { token, role, name } = authState;

  const login = (auth) => {
    setAuthState(auth);
    localStorage.setItem('cargolink_auth', JSON.stringify(auth));
  };

  const logout = () => {
    setAuthState({ token: null, role: null, name: null });
    localStorage.removeItem('cargolink_auth');
  };

  return (
    <AuthContext.Provider value={{ token, role, name, login, logout }}>
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => useContext(AuthContext);

