import { Navigate, useNavigate } from "react-router-dom";
import { ForgotPasswordScreen } from "./ForgotPasswordScreen.jsx";
import { useAuth } from "./AuthContext.jsx";
import { authService } from "../services";
import { useToast } from "../hooks/useToast.js";
import { Toast } from "../components/toast/Toast.jsx";
import { PageLoader } from "../components/feedback/PageLoader.jsx";
import { GlobalLoadingBar } from "../components/feedback/GlobalLoadingBar.jsx";

export function ForgotPasswordRoute() {
  const { user, loading }         = useAuth();
  const { toasts, toast, remove } = useToast();
  const navigate                  = useNavigate();

  if (loading) {
    return (
      <div className="auth-loading">
        <PageLoader label="Carregando…" />
      </div>
    );
  }
  if (user) return <Navigate to="/" replace />;

  async function handleReset({ email, code, newPassword }) {
    await authService.resetPassword({ email, code, newPassword });
    toast("Senha redefinida! Faça login com a nova senha.", "success");
    setTimeout(() => navigate("/login", { replace: true }), 700);
  }

  return (
    <>
      <GlobalLoadingBar />
      <Toast toasts={toasts} remove={remove} />
      <ForgotPasswordScreen
        onRequestCode={({ email }) => authService.forgotPassword({ email })}
        onReset={handleReset}
        onBackToLogin={() => navigate("/login")}
        toast={toast}
      />
    </>
  );
}
