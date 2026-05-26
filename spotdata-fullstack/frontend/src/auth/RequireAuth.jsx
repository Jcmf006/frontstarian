import { Navigate, useLocation } from "react-router-dom";
import { useAuth } from "./AuthContext.jsx";
import { PageLoader } from "../components/feedback/PageLoader.jsx";

export function RequireAuth({ children }) {
  const { user, loading } = useAuth();
  const location          = useLocation();

  if (loading) {
    return (
      <div className="auth-loading">
        <PageLoader label="Carregando sua sessão…" />
      </div>
    );
  }
  if (!user) return <Navigate to="/login" replace state={{ from: location }} />;

  return children;
}
