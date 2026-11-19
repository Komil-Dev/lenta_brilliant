import React, { createContext, useContext, useEffect, useState } from "react";

const AuthContext = createContext(null);

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(() => {
    try { return JSON.parse(localStorage.getItem("lb-admin-user") || "null"); } catch { return null; }
  });
  const [isLoadingAuth, setIsLoadingAuth] = useState(false);
  const [isLoadingPublicSettings, setIsLoadingPublicSettings] = useState(false);
  const isAuthenticated = !!user;

  // The httpOnly session cookie is the real credential; localStorage only remembers who is logged in.
  useEffect(() => {
    if (!user) return;
    fetch("/api/auth/me").then((r) => {
      if (r.status === 401) { setUser(null); localStorage.removeItem("lb-admin-user"); }
    }).catch(() => {});
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);
  const authChecked = true;

  const login = async (email, password) => {
    const data = await fetch("/api/auth/login", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ email, password })
    }).then(async r => {
      const body = await r.json().catch(() => ({}));
      if (!r.ok) throw new Error(body.error || "Login failed");
      return body;
    });
    setUser(data.user);
    localStorage.setItem("lb-admin-user", JSON.stringify(data.user));
    return data.user;
  };

  const logout = () => {
    fetch("/api/auth/logout", { method: "POST" }).catch(() => {});
    setUser(null);
    localStorage.removeItem("lb-admin-user");
  };

  const navigateToLogin = () => {
    window.location.href = "/admin";
  };

  return (
    <AuthContext.Provider value={{
      user, isAuthenticated, isLoadingAuth, isLoadingPublicSettings,
      authError: null, appPublicSettings: null, authChecked,
      login, logout, navigateToLogin,
      checkUserAuth: async () => {}, checkAppState: async () => {}
    }}>
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) throw new Error("useAuth must be used within an AuthProvider");
  return context;
};
