import { createContext, useContext, useState, useEffect } from "react";
import { api, saveToken, clearToken, hasToken } from "../api/client";

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser]       = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (hasToken()) {
      api.getMe()
        .then(u => { if (u && u.id) setUser(u); else clearToken(); })
        .catch(() => { clearToken(); })
        .finally(() => setLoading(false));
    } else {
      setLoading(false);
    }
  }, []);

  const login = async (email, password) => {
    try {
      const data = await api.login(email, password);
      if (!data?.token) throw new Error("Invalid response from server");
      saveToken(data.token);
      setUser(data.user);
      return data.user;
    } catch (err) {
      throw new Error(err.message || "Login failed");
    }
  };

  const register = async (formData) => {
    try {
      const data = await api.register(formData);
      if (!data?.token) throw new Error("Invalid response from server");
      saveToken(data.token);
      setUser(data.user);
      return data.user;
    } catch (err) {
      throw new Error(err.message || "Registration failed");
    }
  };

  const logout = () => {
    clearToken();
    setUser(null);
  };

  return (
    <AuthContext.Provider value={{ user, loading, login, register, logout }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  return useContext(AuthContext);
}
