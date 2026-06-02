import { Navigate } from "react-router-dom";
import { useAuth } from "./AuthContext.jsx";
import { PageLoader } from "../components/feedback/PageLoader.jsx";
import { hasAnyRole } from "../helpers/roles.js";

// Gates a route by role. Assumes it sits below <RequireAuth>, but re-checks the
// session defensively. Users without an allowed role are bounced to redirectTo.
export function RequireRole({ roles, children, redirectTo = "/" }) {
  const { user, loading } = useAuth();

  if (loading) {
    return (
      <div className="auth-loading">
        <PageLoader label="Carregando…" />
      </div>
    );
  }
  if (!user) return <Navigate to="/login" replace />;
  if (!hasAnyRole(user.role, roles)) return <Navigate to={redirectTo} replace />;

  return children;
}
