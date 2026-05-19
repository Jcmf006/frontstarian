export function extractErrorMessage(err, fallback = "Algo deu errado. Tente novamente.") {
  const data = err?.response?.data;
  if (typeof data === "string" && data.trim()) return data;
  if (data?.detail) {
    if (typeof data.detail === "string") return data.detail;
    if (Array.isArray(data.detail) && data.detail[0]?.msg) return data.detail[0].msg;
    if (typeof data.detail === "object" && data.detail.message) return data.detail.message;
  }
  if (data?.message) return data.message;
  if (err?.message === "Network Error") return "Sem conexão com o servidor.";
  if (err?.message) return err.message;
  return fallback;
}
