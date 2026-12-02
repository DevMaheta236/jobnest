import { createContext, useContext, useState, useEffect, useCallback } from "react";
import api from "../api/axios";

const AuthContext = createContext(null);
const STORAGE_KEY = "jobnest_user";

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true); // true while we check the saved token

  const logout = useCallback(() => {
    localStorage.removeItem(STORAGE_KEY);
    setUser(null);
  }, []);

  // On first load: if a token is saved, confirm it with the server
  useEffect(() => {
    const restoreSession = async () => {
      try {
        const stored = JSON.parse(localStorage.getItem(STORAGE_KEY));
        if (stored?.token) {
          const { data } = await api.get("/auth/me");
          const restored = { ...data, token: stored.token };
          localStorage.setItem(STORAGE_KEY, JSON.stringify(restored));
          setUser(restored);
        }
      } catch {
        localStorage.removeItem(STORAGE_KEY); // token invalid or expired
      } finally {
        setLoading(false);
      }
    };
    restoreSession();
  }, []);

  // Logout automatically when the axios interceptor reports an expired token
  useEffect(() => {
    window.addEventListener("auth:logout", logout);
    return () => window.removeEventListener("auth:logout", logout);
  }, [logout]);

  const saveUser = (data) => {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
    setUser(data);
  };

  const login = async (email, password) => {
    const { data } = await api.post("/auth/login", { email, password });
    saveUser(data);
    return data;
  };

  const register = async (formData) => {
    const { data } = await api.post("/auth/register", formData);
    saveUser(data);
    return data;
  };

  // Used later by the Profile page to refresh the stored user after an update
  const updateUser = (updates) => saveUser({ ...user, ...updates });

  return (
    <AuthContext.Provider value={{ user, loading, login, register, logout, updateUser }}>
      {children}
    </AuthContext.Provider>
  );
};

// Custom hook: const { user, login } = useAuth();
export const useAuth = () => useContext(AuthContext);