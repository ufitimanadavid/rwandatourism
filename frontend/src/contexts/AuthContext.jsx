import { createContext, useContext, useEffect, useState } from "react";
import api from "../services/api";

const AuthContext = createContext(null);
export const useAuth = () => useContext(AuthContext);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const token = localStorage.getItem("atr_token") || sessionStorage.getItem("atr_token");
    if (!token) { setLoading(false); return; }
    api.get("/auth/me").then((r) => setUser(r.data)).catch(() => logout()).finally(() => setLoading(false));
  }, []);

  const login = async (email, password, remember) => {
    const { data } = await api.post("/auth/login", { email, password, remember });
    localStorage.removeItem("atr_token"); sessionStorage.removeItem("atr_token");
    (remember ? localStorage : sessionStorage).setItem("atr_token", data.token);
    setUser(data.user);
    return data.user;
  };

  function logout() {
    localStorage.removeItem("atr_token"); sessionStorage.removeItem("atr_token");
    setUser(null);
  }

  return <AuthContext.Provider value={{ user, setUser, loading, login, logout }}>{children}</AuthContext.Provider>;
}
