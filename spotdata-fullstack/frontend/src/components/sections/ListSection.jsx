import { useState } from "react";
import { documentsService } from "../../services";
import { extractErrorMessage } from "../../helpers/errors.js";

const CATEGORY_BADGE = {
  documents: { cls: "b-purple", label: "DOC" },
  images:    { cls: "b-amber",  label: "IMG" },
  text:      { cls: "b-teal",   label: "TXT" },
};

export function ListSection({ onResult, toast }) {
  const [filter, setFilter] = useState("");
  const [loading, setLoading] = useState(false);

  const submit = async () => {
    setLoading(true);
    try {
      const filterValue = filter.trim().toLowerCase();
      const categoryParam = ["documents", "images", "text"].includes(filterValue) ? filterValue : null;
      const res = await documentsService.list({ category: categoryParam });
      let docs = res.items ?? res.documents ?? res.results ?? [];

      if (filterValue && !categoryParam) {
        docs = docs.filter((d) => d.file_name?.toLowerCase().includes(filterValue));
      }

      if (!docs.length) {
        onResult("Nenhum documento indexado encontrado.");
        return;
      }

      const rows = docs.map((d) => {
        const badge = CATEGORY_BADGE[d.category?.toLowerCase()] ?? { cls: "b-teal", label: "?" };
        const date = d.uploaded_at
          ? new Date(d.uploaded_at).toLocaleDateString("pt-BR")
          : "—";
        const version = d.latest_version ?? "—";

        return `
          <div class="result-card">
            <div class="rc-header">
              <span class="badge ${badge.cls}">${badge.label}</span>
              <span class="rc-source">${d.file_name || "—"}</span>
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
      toast(extractErrorMessage(e), "error");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div style={{ display: "flex", gap: "8px", alignItems: "center" }}>
      <input
        className="input"
        placeholder="filtrar (documents/images/text ou parte do nome)…"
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
