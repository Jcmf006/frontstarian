// Friendly PT-BR defaults per HTTP status, used when the backend gives no
// readable message (or only an English one) so the UI never shows a blank/raw error.
const STATUS_FALLBACKS = {
  401: "Sua sessão expirou. Faça login novamente.",
  403: "Você não tem permissão para realizar esta ação.",
  404: "Recurso não encontrado.",
  408: "A requisição demorou demais. Tente novamente.",
  429: "Muitas requisições. Aguarde um instante e tente novamente.",
  500: "Erro interno do servidor. Tente novamente mais tarde.",
  502: "Servidor indisponível no momento. Tente novamente.",
  503: "Servidor indisponível no momento. Tente novamente.",
  504: "Servidor indisponível no momento. Tente novamente.",
};

// Backend messages that arrive in English; show a friendly PT-BR version instead.
const MESSAGE_TRANSLATIONS = {
  "Insufficient permissions for this operation.":
    "Você não tem permissão para realizar esta ação.",
  "You don't have access to this category.":
    "Você não tem acesso a esta categoria.",
};

function rawMessage(data) {
  if (typeof data === "string" && data.trim()) return data.trim();
  if (data?.detail) {
    if (typeof data.detail === "string") return data.detail;
    if (Array.isArray(data.detail) && data.detail[0]?.msg) return data.detail[0].msg;
    if (typeof data.detail === "object" && data.detail.message) return data.detail.message;
  }
  if (data?.message) return data.message;
  return null;
}

export function extractErrorMessage(err, fallback = "Algo deu errado. Tente novamente.") {
  const status  = err?.response?.status;
  const message = rawMessage(err?.response?.data);

  if (message) return MESSAGE_TRANSLATIONS[message] ?? message;
  if (err?.message === "Network Error") return "Sem conexão com o servidor.";
  if (status && STATUS_FALLBACKS[status]) return STATUS_FALLBACKS[status];
  if (err?.message) return err.message;
  return fallback;
}
