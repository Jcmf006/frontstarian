import { useEffect, useState } from "react";
import { documentsService } from "../../services";
import { extractErrorMessage } from "../../helpers/errors.js";

const KANBAN_COLUMNS = [
  { key: "documents", label: "Documentos", color: "#9D6EFF" },
  { key: "images",    label: "Imagens",    color: "#F2B559" },
  { key: "text",      label: "Texto",      color: "#5DCAA5" },
];

function groupDocsForKanban(docs) {
  const buckets = { documents: [], images: [], text: [] };

  for (const d of docs) {
    const cat = (d.category || "").toLowerCase();
    if (buckets[cat]) buckets[cat].push(d);
  }

  const sortDocs = (a, b) => {
    const da = a.uploaded_at ? Date.parse(a.uploaded_at) : 0;
    const db = b.uploaded_at ? Date.parse(b.uploaded_at) : 0;
    return db - da;
  };

  return KANBAN_COLUMNS.map((col) => ({
    ...col,
    items: buckets[col.key].slice().sort(sortDocs),
  }));
}

export function FilesScreen({ onSuggestion, toast }) {
  const [docs, setDocs]       = useState([]);
  const [loading, setLoading] = useState(false);
  const [loaded, setLoaded]   = useState(false);

  const load = async () => {
    setLoading(true);
    try {
      const res = await documentsService.list({ limit: 200 });
      setDocs(res.items ?? res.documents ?? res.results ?? []);
      setLoaded(true);
    } catch (e) {
      toast(extractErrorMessage(e), "error");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { load(); }, []);

  const columns = groupDocsForKanban(docs);
  const total = docs.length;

  return (
    <>
      <div className="files-toolbar">
        <button
          className="files-action-btn files-action-btn--icon"
          onClick={load}
          disabled={loading}
          aria-label="Atualizar"
          title="Atualizar"
        >
          {loading ? <span className="spinner" /> : "↻"}
        </button>
        <button className="files-action-btn" onClick={() => onSuggestion("search")}>
          <span>🔍</span>
          <span>Buscar documento</span>
        </button>
        <button className="files-action-btn" onClick={() => onSuggestion("upload")}>
          <span>📤</span>
          <span>Enviar arquivo</span>
        </button>
        <button className="files-action-btn" onClick={() => onSuggestion("text")}>
          <span>✏️</span>
          <span>Indexar texto</span>
        </button>
      </div>

      <div className="files-list">
        {loaded && total === 0 ? (
          <div className="files-empty">
            <div className="files-empty-icon">📂</div>
            <div className="files-empty-title">Nenhum arquivo indexado</div>
            <div className="files-empty-hint">
              Envie um documento usando <strong>Enviar arquivo</strong> ou
              <strong> Indexar texto</strong> para começar.
            </div>
          </div>
        ) : (
          <div className="kb-board">
            {columns.map((col) => (
              <div className="kb-col" key={col.key}>
                <div
                  className="kb-col-header"
                  style={{ borderTopColor: col.color }}
                >
                  <span className="kb-col-title" style={{ color: col.color }}>
                    {col.label}
                  </span>
                  <span className="kb-col-count">{col.items.length}</span>
                </div>
                <div className="kb-col-body">
                  {col.items.length === 0 ? (
                    <div className="kb-col-empty">
                      {loading && !loaded ? "carregando…" : "vazio"}
                    </div>
                  ) : (
                    col.items.map((doc) => {
                      const date = doc.uploaded_at
                        ? new Date(doc.uploaded_at).toLocaleDateString("pt-BR")
                        : "—";
                      const versionsCount = doc.versions_count ?? 0;
                      const latest = doc.latest_version;
                      return (
                        <div className="kb-card" key={doc.id}>
                          <p className="kb-card-name">{doc.file_name || "—"}</p>
                          <div className="kb-card-meta">
                            <span className="kb-card-date">{date}</span>
                          </div>
                          <div className="kb-card-history">
                            <div className="kb-ver-row">
                              <span className="file-ver-num">
                                v{latest ?? "?"}
                              </span>
                              <span className="file-ver-latest">LATEST</span>
                              {versionsCount > 1 && (
                                <span className="file-ver-num" style={{ marginLeft: "auto", opacity: 0.6 }}>
                                  {versionsCount} versões
                                </span>
                              )}
                            </div>
                          </div>
                        </div>
                      );
                    })
                  )}
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </>
  );
}
