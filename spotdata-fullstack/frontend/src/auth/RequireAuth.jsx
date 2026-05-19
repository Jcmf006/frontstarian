import { Navigate, useLocation } from "react-router-dom";
import { useAuth } from "./AuthContext.jsx";

export function RequireAuth({ children }) {
  const { user, loading } = useAuth();
  const location          = useLocation();

  if (loading) return <div className="auth-loading">Carregando…</div>;
  if (!user)   return <Navigate to="/login" replace state={{ from: location }} />;

  return children;
}
