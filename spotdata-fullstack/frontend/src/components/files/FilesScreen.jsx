import { useEffect, useState } from "react";
import { listDocuments } from "../../api.js";

const KANBAN_COLUMNS = [
  { key: "pdf",   label: "PDF",    color: "#9D6EFF" },
  { key: "foto",  label: "Imagem", color: "#F2B559" },
  { key: "texto", label: "Texto",  color: "#5DCAA5" },
];

function groupDocsForKanban(docs) {
  const buckets = { pdf: new Map(), foto: new Map(), texto: new Map() };

  for (const d of docs) {
    const type = (d.content_type || "").toLowerCase();
    const bucket = buckets[type];
    if (!bucket) continue;
    const source = d.source_name || "—";
    if (!bucket.has(source)) bucket.set(source, []);
    bucket.get(source).push(d);
  }

  const sortVersions = (a, b) => {
    const va = Number(a.version) || 0;
    const vb = Number(b.version) || 0;
    if (vb !== va) return vb - va;
    const da = a.created_at ? Date.parse(a.created_at) : 0;
    const db = b.created_at ? Date.parse(b.created_at) : 0;
    return db - da;
  };

  return KANBAN_COLUMNS.map((col) => ({
    ...col,
    items: Array.from(buckets[col.key].entries())
      .map(([source, versions]) => ({
        source,
        versions: versions.slice().sort(sortVersions),
      }))
      .sort((a, b) => a.source.localeCompare(b.source)),
  }));
}

export function FilesScreen({ onSuggestion, toast }) {
  const [docs, setDocs]       = useState([]);
  const [loading, setLoading] = useState(false);
  const [loaded, setLoaded]   = useState(false);

  const load = async () => {
    setLoading(true);
    try {
      const res = await listDocuments();
      setDocs(res.documents ?? res.results ?? []);
      setLoaded(true);
    } catch (e) {
      toast(e.message, "error");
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
                    col.items.map((group) => {
                      const latest = group.versions[0];
                      const date = latest?.created_at
                        ? new Date(latest.created_at).toLocaleDateString("pt-BR")
                        : "—";
                      return (
                        <div className="kb-card" key={col.key + ":" + group.source}>
                          <p className="kb-card-name">{group.source}</p>
                          <div className="kb-card-meta">
                            <span className="kb-card-date">{date}</span>
                          </div>
                          <div className="kb-card-history">
                            {group.versions.map((v, i) => (
                              <div className="kb-ver-row" key={v.id ?? i}>
                                <span className="file-ver-num">
                                  v{v.version ?? group.versions.length - i}
                                </span>
                                {i === 0 && (
                                  <span className="file-ver-latest">LATEST</span>
                                )}
                              </div>
                            ))}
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
