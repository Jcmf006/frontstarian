import { Navigate, useLocation, useNavigate } from "react-router-dom";
import { AuthScreen } from "./AuthScreen.jsx";
import { useAuth } from "./AuthContext.jsx";
import { useToast } from "../hooks/useToast.js";
import { Toast } from "../components/toast/Toast.jsx";
import { PageLoader } from "../components/feedback/PageLoader.jsx";
import { GlobalLoadingBar } from "../components/feedback/GlobalLoadingBar.jsx";

export function LoginRoute() {
  const { user, loading, login }  = useAuth();
  const { toasts, toast, remove } = useToast();
  const navigate                  = useNavigate();
  const location                  = useLocation();

  if (loading) {
    return (
      <div className="auth-loading">
        <PageLoader label="Carregando…" />
      </div>
    );
  }
  if (user) {
    const redirectTo = location.state?.from?.pathname || "/";
    return <Navigate to={redirectTo} replace />;
  }

  async function handleSubmit(payload) {
    await login(payload);
    navigate("/", { replace: true });
  }

  return (
    <>
      <GlobalLoadingBar />
      <Toast toasts={toasts} remove={remove} />
      <AuthScreen
        mode="login"
        onSubmit={handleSubmit}
        onSwitchMode={() => navigate("/register")}
        onForgotPassword={() => navigate("/forgot-password")}
        toast={toast}
      />
    </>
  );
}
