import { useState } from "react";
import { listDocuments } from "../../api.js";

export function ListSection({ onResult, toast }) {
  const [filter, setFilter] = useState("");
  const [loading, setLoading] = useState(false);

  const submit = async () => {
    setLoading(true);
    try {
      const res = await listDocuments(filter.trim() || null);
      const docs = res.documents ?? res.results ?? [];

      if (!docs.length) {
        onResult("Nenhum documento indexado encontrado.");
        return;
      }

      const rows = docs.map((d, i) => {
        const typeClass =
          d.content_type?.toLowerCase() === "pdf"  ? "b-purple" :
          d.content_type?.toLowerCase() === "foto" ? "b-amber"  : "b-teal";
        const typeLabel =
          { pdf: "PDF", foto: "IMG", texto: "TXT" }[d.content_type?.toLowerCase()] || "?";
        const date = d.created_at
          ? new Date(d.created_at).toLocaleDateString("pt-BR")
          : "—";
        const version = d.version ?? (i + 1);

        return `
          <div class="result-card">
            <div class="rc-header">
              <span class="badge ${typeClass}">${typeLabel}</span>
              <span class="rc-source">${d.source_name || "—"}</span>
              <span class="rc-dist" style="margin-left:auto">v${version}</span>
              <span class="rc-dist">${date}</span>
            </div>
            <div class="rc-excerpt" style="font-size:11px;opacity:0.55">
              ID: ${d.id?.slice(0, 8) ?? "—"}…
            </div>
          </div>`;
      }).join("");

      onResult(
        `<strong>${docs.length} documento${docs.length !== 1 ? "s" : ""}</strong> indexado${docs.length !== 1 ? "s" : ""}:` +
        `<div class="results-list">${rows}</div>`
      );
    } catch (e) {
      toast(e.message, "error");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div style={{ display: "flex", gap: "8px", alignItems: "center" }}>
      <input
        className="input"
        placeholder="filtrar por fonte (opcional)…"
        value={filter}
        onChange={(e) => setFilter(e.target.value)}
        onKeyDown={(e) => e.key === "Enter" && submit()}
        style={{ flex: 1 }}
      />
      <button
        className="send-btn"
        onClick={submit}
        disabled={loading}
        style={{ borderRadius: "8px" }}
      >
        {loading ? <span className="spinner" /> : "📋"}
      </button>
    </div>
  );
}
