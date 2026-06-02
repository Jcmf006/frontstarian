import { useState } from "react";
import { extractErrorMessage } from "../helpers/errors.js";

function EyeIcon({ size = 16, className = "btn-icon" }) {
  return (
    <svg
      className={className}
      viewBox="0 0 16 16"
      width={size}
      height={size}
      fill="none"
      stroke="currentColor"
      strokeWidth="1.4"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <path d="M1.5 8s2.5-4.5 6.5-4.5S14.5 8 14.5 8s-2.5 4.5-6.5 4.5S1.5 8 1.5 8Z" />
      <circle cx="8" cy="8" r="2" />
    </svg>
  );
}

function EyeOffIcon({ size = 16, className = "btn-icon" }) {
  return (
    <svg
      className={className}
      viewBox="0 0 16 16"
      width={size}
      height={size}
      fill="none"
      stroke="currentColor"
      strokeWidth="1.4"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <path d="M2.5 3.5 13.5 12.5" />
      <path d="M6.4 4.3A7.6 7.6 0 0 1 8 4.2c4 0 6.5 3.8 6.5 3.8a13 13 0 0 1-2.1 2.6" />
      <path d="M3.6 5.5A13 13 0 0 0 1.5 8s2.5 4.5 6.5 4.5c.9 0 1.7-.2 2.4-.5" />
      <path d="M6.6 6.6a2 2 0 0 0 2.8 2.8" />
    </svg>
  );
}

export function AuthScreen({ mode = "login", onSubmit, onSwitchMode, onForgotPassword, toast }) {
  const [name, setName]             = useState("");
  const [email, setEmail]           = useState("");
  const [password, setPassword]     = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [submitting, setSubmitting] = useState(false);

  const isLogin = mode === "login";

  async function handleSubmit(e) {
    e.preventDefault();
    if (submitting) return;
    setSubmitting(true);
    try {
      if (isLogin) await onSubmit({ email, password });
      else         await onSubmit({ name, email, password });
    } catch (err) {
      toast?.(extractErrorMessage(err, "Não foi possível autenticar."), "error");
      setSubmitting(false);
    }
  }

  return (
    <div className="auth-shell">
      <div className="auth-card">
        <div className="auth-brand">
          <div className="brand-dot" />
          <span className="brand-name">SpotData</span>
        </div>

        <h1 className="auth-title">
          {isLogin ? "Bem-vindo de volta" : "Crie sua conta"}
        </h1>
        <p className="auth-subtitle">
          {isLogin
            ? "Entre para continuar conversando com o SpotData."
            : "Comece agora a indexar e conversar com seus documentos."}
        </p>

        <div className="auth-tabs">
          <button
            type="button"
            className={`auth-tab ${isLogin ? "active" : ""}`}
            onClick={() => !submitting && !isLogin && onSwitchMode?.()}
          >
            Entrar
          </button>
          <button
            type="button"
            className={`auth-tab ${!isLogin ? "active" : ""}`}
            onClick={() => !submitting && isLogin && onSwitchMode?.()}
          >
            Criar conta
          </button>
        </div>

        <form className="auth-form" onSubmit={handleSubmit}>
          {!isLogin && (
            <label className="auth-field">
              <span>Nome</span>
              <input
                type="text"
                autoComplete="name"
                value={name}
                onChange={(e) => setName(e.target.value)}
                required
                minLength={2}
                disabled={submitting}
              />
            </label>
          )}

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

          <label className="auth-field">
            <span>Senha</span>
            <div className="auth-input-wrap">
              <input
                type={showPassword ? "text" : "password"}
                autoComplete={isLogin ? "current-password" : "new-password"}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                required
                minLength={6}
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

          <button type="submit" className="auth-submit" disabled={submitting}>
            {submitting ? "Aguarde…" : isLogin ? "Entrar" : "Criar conta"}
          </button>

          {isLogin && onForgotPassword && (
            <button
              type="button"
              className="auth-link auth-link--forgot"
              onClick={() => !submitting && onForgotPassword()}
            >
              Esqueceu a senha?
            </button>
          )}
        </form>

        <p className="auth-footer">
          {isLogin ? (
            <>
              Ainda não tem conta?{" "}
              <button type="button" className="auth-link" onClick={() => !submitting && onSwitchMode?.()}>
                Criar conta
              </button>
            </>
          ) : (
            <>
              Já tem conta?{" "}
              <button type="button" className="auth-link" onClick={() => !submitting && onSwitchMode?.()}>
                Entrar
              </button>
            </>
          )}
        </p>
      </div>
    </div>
  );
}
