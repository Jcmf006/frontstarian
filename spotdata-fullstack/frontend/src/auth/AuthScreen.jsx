import { useState } from "react";
import { extractErrorMessage } from "../helpers/errors.js";

export function AuthScreen({ mode = "login", onSubmit, onSwitchMode, toast }) {
  const [name, setName]             = useState("");
  const [email, setEmail]           = useState("");
  const [password, setPassword]     = useState("");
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
          <span className="brand-ver">v0.1</span>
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
            <input
              type="password"
              autoComplete={isLogin ? "current-password" : "new-password"}
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
              minLength={6}
              disabled={submitting}
            />
          </label>

          <button type="submit" className="auth-submit" disabled={submitting}>
            {submitting ? "Aguarde…" : isLogin ? "Entrar" : "Criar conta"}
          </button>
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
