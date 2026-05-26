import { Navigate, useNavigate } from "react-router-dom";
import { AuthScreen } from "./AuthScreen.jsx";
import { useAuth } from "./AuthContext.jsx";
import { useToast } from "../hooks/useToast.js";
import { Toast } from "../components/toast/Toast.jsx";
import { PageLoader } from "../components/feedback/PageLoader.jsx";
import { GlobalLoadingBar } from "../components/feedback/GlobalLoadingBar.jsx";

export function RegisterRoute() {
  const { user, loading, register } = useAuth();
  const { toasts, toast, remove }   = useToast();
  const navigate                    = useNavigate();

  if (loading) {
    return (
      <div className="auth-loading">
        <PageLoader label="Carregando…" />
      </div>
    );
  }
  if (user) return <Navigate to="/" replace />;

  async function handleSubmit(payload) {
    await register(payload);
    navigate("/", { replace: true });
  }

  return (
    <>
      <GlobalLoadingBar />
      <Toast toasts={toasts} remove={remove} />
      <AuthScreen
        mode="register"
        onSubmit={handleSubmit}
        onSwitchMode={() => navigate("/login")}
        toast={toast}
      />
    </>
  );
}
