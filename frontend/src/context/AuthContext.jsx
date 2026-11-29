import { createContext, useContext, useEffect, useState, useCallback } from "react";
import {
  apiFetch,
  configureAuthHandlers,
  refreshSessionRequest,
  setMemoryAccessToken,
} from "../api/apiClient";

const AuthContext = createContext(null);

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [accessToken, setAccessToken] = useState(null);
  const [loading, setLoading] = useState(true);

  const applySession = useCallback((data) => {
    setAccessToken(data.accessToken);
    setMemoryAccessToken(data.accessToken);
    setUser(data.user);
  }, []);

  const clearSession = useCallback(() => {
    setAccessToken(null);
    setMemoryAccessToken(null);
    setUser(null);
  }, []);

  useEffect(() => {
    configureAuthHandlers({
      getToken: accessToken,
      onRefreshed: (data) => applySession(data),
      onExpired: () => clearSession(),
    });
  }, [accessToken, applySession, clearSession]);

  // Restore session silently via HttpOnly refresh cookie on initial page load
  useEffect(() => {
    let active = true;
    const initAuth = async () => {
      try {
        const data = await refreshSessionRequest();
        if (active) applySession(data);
      } catch {
        if (active) clearSession();
      } finally {
        if (active) setLoading(false);
      }
    };
    initAuth();
    return () => {
      active = false;
    };
  }, [applySession, clearSession]);

  const login = async (email, password) => {
    const data = await apiFetch("/api/auth/login", {
      method: "POST",
      body: JSON.stringify({ email, password }),
      skipAuthRefresh: true,
    });
    applySession(data);
    return data.user;
  };

  const register = async (payload) => {
    const data = await apiFetch("/api/auth/register", {
      method: "POST",
      body: JSON.stringify(payload),
      skipAuthRefresh: true,
    });
    applySession(data);
    return data.user;
  };

  const logout = async () => {
    try {
      await apiFetch("/api/auth/logout", {
        method: "POST",
        skipAuthRefresh: true,
      });
    } finally {
      clearSession();
    }
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        accessToken,
        loading,
        isAuthenticated: Boolean(user && accessToken),
        isAdmin: user?.role === "admin",
        login,
        register,
        logout,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const ctx = useContext(AuthContext);
  if (!ctx) {
    throw new Error("useAuth must be used inside an AuthProvider");
  }
  return ctx;
};
