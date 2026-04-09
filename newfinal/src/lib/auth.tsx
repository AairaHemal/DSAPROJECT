import React, { createContext, useContext, useState, useCallback, useEffect } from "react";

interface AuthUser {
  name: string;
  email: string;
  role: string;
}

interface AuthContextType {
  user: AuthUser | null;
  setUser: (u: AuthUser | null) => void;
  logout: () => void;
}

const AuthContext = createContext<AuthContextType>({
  user: null,
  setUser: () => {},
  logout: () => {},
});

export const useAuth = () => useContext(AuthContext);

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {

  // ✅ SAFE LOCAL STORAGE LOAD
  const [user, setUser] = useState<AuthUser | null>(() => {
    try {
      const saved = localStorage.getItem("approval_hub_user");
      return saved ? JSON.parse(saved) : null;
    } catch (err) {
      console.error("Invalid localStorage user:", err);
      localStorage.removeItem("approval_hub_user");
      return null;
    }
  });

  // ✅ KEEP LOCALSTORAGE IN SYNC (NEW 🔥)
  useEffect(() => {
    try {
      if (user) {
        localStorage.setItem("approval_hub_user", JSON.stringify(user));
      } else {
        localStorage.removeItem("approval_hub_user");
      }
    } catch (err) {
      console.error("LocalStorage error:", err);
    }
  }, [user]);

  // ✅ SET USER
  const handleSetUser = useCallback((u: AuthUser | null) => {
    setUser(u);
  }, []);

  // ✅ LOGOUT
  const logout = useCallback(() => {
    setUser(null);
  }, []);

  return (
    <AuthContext.Provider value={{ user, setUser: handleSetUser, logout }}>
      {children}
    </AuthContext.Provider>
  );
};