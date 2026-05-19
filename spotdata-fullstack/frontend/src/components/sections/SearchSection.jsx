import { useState } from "react";
import { documentsService } from "../../services";
import { extractErrorMessage } from "../../helpers/errors.js";

export function SearchSection({ onResult, toast }) {
  const [query, setQuery] = useState("");
  const [nResults, setNResults] = useState(5);
  const [loading, setLoading] = useState(false);

  const submit = async () => {
    if (!query.trim()) { toast("Query vazia", "error"); return; }
    setLoading(true);
    try {
      const res = await documentsService.search(query.trim(), nResults);
      const results = res.results ?? [];
      if (!results.length) {
        onResult(`Nenhum resultado encontrado para <strong>"${query}"</strong>. Tente outros termos.`);
        return;
      }
      const cards = results.map((r) => {
        const ct = r.content_type?.toLowerCase();
        const typeClass =
          ct === "pdf"  ? "b-purple" :
          ct === "foto" ? "b-amber"  : "b-teal";
        const typeLabel =
          { pdf: "PDF", foto: "IMG", texto: "TXT", doc: "DOC" }[ct] || "?";
        const dist = typeof r.distance === "number" ? r.distance.toFixed(4) : "—";
        return `<div class="result-card">
          <div class="rc-header">
            <span class="badge ${typeClass}">${typeLabel}</span>
            <span class="rc-source">${r.file_name || "—"}</span>
            <span class="rc-dist">dist ${dist}</span>
          </div>
          <div class="rc-excerpt">${r.snippet ?? ""}</div>
        </div>`;
      }).join("");
      onResult(
        `Encontrei <strong>${results.length} resultado${results.length !== 1 ? "s" : ""}</strong> para <strong>"${query}"</strong>:\n<div class="results-list">${cards}</div>`
      );
      setQuery("");
    } catch (e) {
      toast(extractErrorMessage(e), "error");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div style={{ display: "flex", gap: "8px", alignItems: "center" }}>
      <input
        className="input"
        placeholder="o que você quer encontrar?"
        value={query}
        onChange={(e) => setQuery(e.target.value)}
        onKeyDown={(e) => e.key === "Enter" && submit()}
        style={{ flex: 1 }}
      />
      <select
        className="input"
        value={nResults}
        onChange={(e) => setNResults(Number(e.target.value))}
        style={{ width: "64px" }}
      >
        {[3, 5, 10].map((n) => <option key={n}>{n}</option>)}
      </select>
      <button
        className="send-btn"
        onClick={submit}
        disabled={loading}
        style={{ borderRadius: "8px" }}
      >
        {loading ? <span className="spinner" /> : "🔍"}
      </button>
    </div>
  );
}
