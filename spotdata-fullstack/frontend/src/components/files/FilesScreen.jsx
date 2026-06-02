import { useEffect, useRef, useState } from "react";
import { useSearchParams } from "react-router-dom";
import { documentsService } from "../../services";
import { extractErrorMessage } from "../../helpers/errors.js";
import { useAuth } from "../../auth/AuthContext.jsx";
import { canUpload } from "../../helpers/roles.js";
import { PageLoader } from "../feedback/PageLoader.jsx";
import { DocumentDetailModal } from "./DocumentDetailModal.jsx";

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

export function FilesScreen({ onAction, toast }) {
  const [docs, setDocs]               = useState([]);
  const [loading, setLoading]         = useState(false);
  const [loaded, setLoaded]           = useState(false);
  const [selectedDoc, setSelectedDoc] = useState(null);
  const [focusedDocId, setFocusedDocId] = useState(null);
  const cardRefs                      = useRef({});
  const [params, setParams]           = useSearchParams();
  const requestedDocId                = params.get("doc");
  const { user }                      = useAuth();
  const userCanUpload                 = canUpload(user?.role);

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

  useEffect(() => {
    if (!requestedDocId || !loaded) return;
    const doc = docs.find((d) => String(d.id) === String(requestedDocId));
    if (!doc) {
      toast("Documento não encontrado na listagem.", "error");
      const next = new URLSearchParams(params);
      next.delete("doc");
      setParams(next, { replace: true });
      return;
    }
    setFocusedDocId(doc.id);
    setSelectedDoc(doc);
    requestAnimationFrame(() => {
      cardRefs.current[doc.id]?.scrollIntoView({ behavior: "smooth", block: "center" });
    });
    const t = setTimeout(() => setFocusedDocId(null), 2400);
    const next = new URLSearchParams(params);
    next.delete("doc");
    setParams(next, { replace: true });
    return () => clearTimeout(t);
  }, [requestedDocId, loaded]);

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
        {userCanUpload && (
          <button className="files-action-btn" onClick={() => onAction?.("upload")}>
            <span>📤</span>
            <span>Enviar arquivo</span>
          </button>
        )}
      </div>

      <div className="files-list">
        {!loaded && loading ? (
          <PageLoader label="Carregando arquivos…" />
        ) : loaded && total === 0 ? (
          <div className="files-empty">
            <div className="files-empty-icon">📂</div>
            <div className="files-empty-title">Nenhum arquivo indexado</div>
            <div className="files-empty-hint">
              {userCanUpload ? (
                <>Use <strong>Enviar arquivo</strong> para começar.</>
              ) : (
                <>Nenhum documento nas suas categorias ainda.</>
              )}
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
                        <button
                          type="button"
                          className={`kb-card ${focusedDocId === doc.id ? "kb-card--focused" : ""}`}
                          key={doc.id}
                          ref={(el) => {
                            if (el) cardRefs.current[doc.id] = el;
                            else delete cardRefs.current[doc.id];
                          }}
                          onClick={() => setSelectedDoc(doc)}
                        >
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
                        </button>
                      );
                    })
                  )}
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {selectedDoc && (
        <DocumentDetailModal
          doc={selectedDoc}
          onClose={() => setSelectedDoc(null)}
          onDeleted={(deletedId) => {
            setDocs((prev) => prev.filter((d) => d.id !== deletedId));
            setSelectedDoc(null);
          }}
          toast={toast}
        />
      )}
    </>
  );
}
