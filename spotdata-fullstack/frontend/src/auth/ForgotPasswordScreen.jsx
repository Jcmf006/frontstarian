import { useState } from "react";
import { extractErrorMessage } from "../helpers/errors.js";

function EyeIcon({ size = 16, className = "btn-icon" }) {
  return (
    <svg className={className} viewBox="0 0 16 16" width={size} height={size}
      fill="none" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round"
      strokeLinejoin="round" aria-hidden="true">
      <path d="M1.5 8s2.5-4.5 6.5-4.5S14.5 8 14.5 8s-2.5 4.5-6.5 4.5S1.5 8 1.5 8Z" />
      <circle cx="8" cy="8" r="2" />
    </svg>
  );
}

function EyeOffIcon({ size = 16, className = "btn-icon" }) {
  return (
    <svg className={className} viewBox="0 0 16 16" width={size} height={size}
      fill="none" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round"
      strokeLinejoin="round" aria-hidden="true">
      <path d="M2.5 3.5 13.5 12.5" />
      <path d="M6.4 4.3A7.6 7.6 0 0 1 8 4.2c4 0 6.5 3.8 6.5 3.8a13 13 0 0 1-2.1 2.6" />
      <path d="M3.6 5.5A13 13 0 0 0 1.5 8s2.5 4.5 6.5 4.5c.9 0 1.7-.2 2.4-.5" />
      <path d="M6.6 6.6a2 2 0 0 0 2.8 2.8" />
    </svg>
  );
}

export function ForgotPasswordScreen({ onRequestCode, onReset, onBackToLogin, toast }) {
  const [step, setStep]                 = useState("request"); // "request" | "reset"
  const [email, setEmail]               = useState("");
  const [code, setCode]                 = useState("");
  const [newPassword, setNewPassword]   = useState("");
  const [confirm, setConfirm]           = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [submitting, setSubmitting]     = useState(false);

  async function handleRequest(e) {
    e.preventDefault();
    if (submitting) return;
    setSubmitting(true);
    try {
      await onRequestCode({ email });
      // The API never reveals whether the email exists — same message either way.
      toast?.("Se o email estiver cadastrado, enviamos um código de 6 dígitos.", "success");
      setStep("reset");
    } catch (err) {
      toast?.(extractErrorMessage(err, "Não foi possível enviar o código."), "error");
    } finally {
      setSubmitting(false);
    }
  }

  async function handleReset(e) {
    e.preventDefault();
    if (submitting) return;
    if (!/^\d{6}$/.test(code)) {
      toast?.("O código deve ter exatamente 6 dígitos.", "error");
      return;
    }
    if (newPassword.length < 8) {
      toast?.("A nova senha deve ter ao menos 8 caracteres.", "error");
      return;
    }
    if (newPassword !== confirm) {
      toast?.("As senhas não coincidem.", "error");
      return;
    }
    setSubmitting(true);
    try {
      await onReset({ email, code, newPassword });
      // Success path navigates away (route handles it); keep the form locked.
    } catch (err) {
      toast?.(extractErrorMessage(err, "Não foi possível redefinir a senha."), "error");
      setSubmitting(false);
    }
  }

  const isRequest = step === "request";

  return (
    <div className="auth-shell">
      <div className="auth-card">
        <div className="auth-brand">
          <div className="brand-dot" />
          <span className="brand-name">SpotData</span>
        </div>

        <h1 className="auth-title">Redefinir senha</h1>
        <p className="auth-subtitle">
          {isRequest
            ? "Informe seu email e enviaremos um código de redefinição."
            : "Digite o código que enviamos e escolha uma nova senha."}
        </p>

        {isRequest ? (
          <form className="auth-form" onSubmit={handleRequest}>
            <label className="auth-field">
              <span>Email</span>
              <input
                type="email"
                autoComplete="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
                disabled={submitting}
              />
            </label>
            <button type="submit" className="auth-submit" disabled={submitting}>
              {submitting ? "Enviando…" : "Enviar código"}
            </button>
          </form>
        ) : (
          <form className="auth-form" onSubmit={handleReset}>
            <label className="auth-field">
              <span>Email</span>
              <input type="email" value={email} readOnly disabled />
            </label>

            <label className="auth-field">
              <span>Código (6 dígitos)</span>
              <input
                type="text"
                inputMode="numeric"
                autoComplete="one-time-code"
                value={code}
                onChange={(e) => setCode(e.target.value.replace(/\D/g, "").slice(0, 6))}
                required
                disabled={submitting}
              />
            </label>

            <label className="auth-field">
              <span>Nova senha</span>
              <div className="auth-input-wrap">
                <input
                  type={showPassword ? "text" : "password"}
                  autoComplete="new-password"
                  value={newPassword}
                  onChange={(e) => setNewPassword(e.target.value)}
                  required
                  minLength={8}
                  disabled={submitting}
                />
                <button
                  type="button"
                  className="auth-input-toggle"
                  onClick={() => setShowPassword((p) => !p)}
                  disabled={submitting}
                  aria-label={showPassword ? "Ocultar senha" : "Mostrar senha"}
                  title={showPassword ? "Ocultar senha" : "Mostrar senha"}
                >
                  {showPassword ? <EyeOffIcon /> : <EyeIcon />}
                </button>
              </div>
            </label>

            <label className="auth-field">
              <span>Confirmar nova senha</span>
              <input
                type={showPassword ? "text" : "password"}
                autoComplete="new-password"
                value={confirm}
                onChange={(e) => setConfirm(e.target.value)}
                required
                minLength={8}
                disabled={submitting}
              />
            </label>

            <button type="submit" className="auth-submit" disabled={submitting}>
              {submitting ? "Redefinindo…" : "Redefinir senha"}
            </button>

            <p className="auth-footer">
              Não recebeu?{" "}
              <button
                type="button"
                className="auth-link"
                onClick={() => !submitting && setStep("request")}
              >
                Enviar outro código
              </button>
            </p>
          </form>
        )}

        <p className="auth-footer">
          <button type="button" className="auth-link" onClick={() => !submitting && onBackToLogin?.()}>
            Voltar para o login
          </button>
        </p>
      </div>
    </div>
  );
}
