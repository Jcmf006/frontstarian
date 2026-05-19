import { createContext, useCallback, useContext, useEffect, useState } from "react";
import { authService } from "../services";
import { clearToken, getToken, setToken } from "../helpers/auth.js";

const AuthContext = createContext(null);

function extractToken(data) {
  return data?.access_token ?? data?.token ?? null;
}

export function AuthProvider({ children }) {
  const [user, setUser]       = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!getToken()) {
      setLoading(false);
      return;
    }
    let cancelled = false;
    authService.me()
      .then((me) => { if (!cancelled) setUser(me); })
      .catch(() => clearToken())
      .finally(() => { if (!cancelled) setLoading(false); });
    return () => { cancelled = true; };
  }, []);

  useEffect(() => {
    const onUnauthorized = () => setUser(null);
    window.addEventListener("spotdata:unauthorized", onUnauthorized);
    return () => window.removeEventListener("spotdata:unauthorized", onUnauthorized);
  }, []);

  const login = useCallback(async ({ email, password }) => {
    const data  = await authService.login({ email, password });
    const token = extractToken(data);
    if (!token) throw new Error("Token não recebido pelo servidor.");
    setToken(token);
    const me = data?.user ?? await authService.me();
    setUser(me);
    return me;
  }, []);

  const register = useCallback(async ({ name, email, password }) => {
    const data  = await authService.register({ name, email, password });
    const token = extractToken(data);
    if (token) {
      setToken(token);
      const me = data?.user ?? await authService.me();
      setUser(me);
      return me;
    }
    return login({ email, password });
  }, [login]);

  const logout = useCallback(() => {
    clearToken();
    setUser(null);
  }, []);

  return (
    <AuthContext.Provider value={{ user, loading, login, register, logout }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error("useAuth deve ser usado dentro de <AuthProvider>");
  return ctx;
}
