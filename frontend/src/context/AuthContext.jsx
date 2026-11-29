import React, { createContext, useContext, useEffect, useState, useCallback } from "react";
import { apiRequest, getStoredToken, setStoredToken } from "../api/client";

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [token, setToken] = useState(() => getStoredToken());
  const [loading, setLoading] = useState(true);

  const loadCurrentUser = useCallback(async (activeToken) => {
    const tk = activeToken || getStoredToken();
    if (!tk) {
      setUser(null);
      setLoading(false);
      return;
    }
    try {
      const res = await apiRequest("/auth/me", { token: tk });
      setUser(res.user || res.data || null);
    } catch {
      setStoredToken(null);
      setToken(null);
      setUser(null);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadCurrentUser(token);
  }, [token, loadCurrentUser]);

  const login = async (email, password) => {
    const res = await apiRequest("/auth/login", {
      method: "POST",
      body: { email, password },
    });
    const receivedToken = res.token || res.data?.token;
    const receivedUser = res.user || res.data?.user;
    if (receivedToken) {
      setStoredToken(receivedToken);
      setToken(receivedToken);
    }
    setUser(receivedUser || null);
    return receivedUser;
  };

  const register = async (payload) => {
    const res = await apiRequest("/auth/register", {
      method: "POST",
      body: payload,
    });
    const receivedToken = res.token || res.data?.token;
    const receivedUser = res.user || res.data?.user;
    if (receivedToken) {
      setStoredToken(receivedToken);
      setToken(receivedToken);
    }
    setUser(receivedUser || null);
    return receivedUser;
  };

  const logout = () => {
    setStoredToken(null);
    setToken(null);
    setUser(null);
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        token,
        loading,
        isAuthenticated: Boolean(user),
        isAdmin: user?.role === "admin",
        login,
        register,
        logout,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  return useContext(AuthContext);
}
