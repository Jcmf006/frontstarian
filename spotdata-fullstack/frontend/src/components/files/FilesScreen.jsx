import { useEffect, useRef, useState } from "react";
import { useSearchParams } from "react-router-dom";
import { documentsService, categoriesService } from "../../services";
import { extractErrorMessage } from "../../helpers/errors.js";
import { useAuth } from "../../auth/AuthContext.jsx";
import { canUpload } from "../../helpers/roles.js";
import { PageLoader } from "../feedback/PageLoader.jsx";
import { DocumentDetailModal } from "./DocumentDetailModal.jsx";

// Cycled across category columns so each one gets a stable accent color.
const CATEGORY_COLORS = [
  "#9D6EFF", "#F2B559", "#5DCAA5", "#5B9CFF", "#F2779A",
  "#E0C341", "#56C2D6", "#B084F5", "#7FB069", "#FF8A5B",
];
const NEUTRAL_COLOR = "#8A8F98";

// Cards per page within each category column (fits without scrolling on most screens).
const PAGE_SIZE = 4;

// Content-type badge shown on each card (the document's `category` field), kept
// so the type is still visible now that columns group by access category.
const TYPE_LABELS = {
  documents: "📄 Doc",
  images: "🖼️ Imagem",
  text: "📝 Texto",
};

const byDateDesc = (a, b) => {
  const da = a.uploaded_at ? Date.parse(a.uploaded_at) : 0;
  const db = b.uploaded_at ? Date.parse(b.uploaded_at) : 0;
  return db - da;
};

// One column per access category (from GET /categories), sorted by name and
// including empty ones so the taxonomy is always visible. Documents whose
// category is unknown or missing fall into a trailing "Sem categoria" column.
function buildCategoryColumns(docs, categories) {
  const known = new Set(categories.map((c) => c.id));
  const buckets = new Map();
  const uncategorized = [];

  for (const d of docs) {
    const cid = d.category_id;
    if (!cid) {
      uncategorized.push(d);
      continue;
    }
    if (!buckets.has(cid)) buckets.set(cid, []);
    buckets.get(cid).push(d);
  }

  const columns = categories
    .slice()
    .sort((a, b) => (a.name || "").localeCompare(b.name || "", "pt-BR"))
    .map((c, i) => ({
      key: c.id,
      label: c.name || c.slug || c.id,
      color: CATEGORY_COLORS[i % CATEGORY_COLORS.length],
      items: (buckets.get(c.id) || []).slice().sort(byDateDesc),
    }));

  // Categories present on documents but not returned by the endpoint (defensive).
  for (const [cid, items] of buckets) {
    if (!known.has(cid)) {
      columns.push({
        key: cid,
        label: cid,
        color: NEUTRAL_COLOR,
        items: items.slice().sort(byDateDesc),
      });
    }
  }

  if (uncategorized.length) {
    columns.push({
      key: "__none__",
      label: "Sem categoria",
      color: NEUTRAL_COLOR,
      items: uncategorized.slice().sort(byDateDesc),
    });
  }

  return columns;
}

export function FilesScreen({ onAction, toast }) {
  const [docs, setDocs]               = useState([]);
  const [categories, setCategories]   = useState([]);
  const [loading, setLoading]         = useState(false);
  const [loaded, setLoaded]           = useState(false);
  const [selectedDoc, setSelectedDoc] = useState(null);
  const [focusedDocId, setFocusedDocId] = useState(null);
  const [colPages, setColPages] = useState({}); // colKey -> current page (1-based)
  const cardRefs                      = useRef({});
  const [params, setParams]           = useSearchParams();
  const requestedDocId                = params.get("doc");
  const { user }                      = useAuth();
  const userCanUpload                 = canUpload(user?.role);

  const load = async () => {
    setLoading(true);
    try {
      const [docsRes, catsRes] = await Promise.all([
        documentsService.list({ limit: 200 }),
        categoriesService.list().catch(() => []),
      ]);
      setDocs(docsRes.items ?? docsRes.documents ?? docsRes.results ?? []);
      setCategories(Array.isArray(catsRes) ? catsRes : catsRes.items ?? []);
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
    // Jump the column to the page that contains the target card (same
    // bucketing/sort used by buildCategoryColumns).
    const colKey = doc.category_id || "__none__";
    const colItems = docs
      .filter((d) => (d.category_id || "__none__") === colKey)
      .sort(byDateDesc);
    const idx = colItems.findIndex((d) => d.id === doc.id);
    if (idx >= 0) {
      setColPages((prev) => ({ ...prev, [colKey]: Math.floor(idx / PAGE_SIZE) + 1 }));
    }
    requestAnimationFrame(() => {
      cardRefs.current[doc.id]?.scrollIntoView({ behavior: "smooth", block: "center" });
    });
    const t = setTimeout(() => setFocusedDocId(null), 2400);
    const next = new URLSearchParams(params);
    next.delete("doc");
    setParams(next, { replace: true });
    return () => clearTimeout(t);
  }, [requestedDocId, loaded]);

  const columns = buildCategoryColumns(docs, categories);
  const total = docs.length;

  const setColPage = (key, value) =>
    setColPages((prev) => ({ ...prev, [key]: value }));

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
                <>Nenhum documento nas categorias ainda.</>
              )}
            </div>
          </div>
        ) : (
          <div className="kb-board">
            {columns.map((col) => {
              // Clamp by derivation: deletions can leave the stored page past the end.
              const totalPages = Math.max(1, Math.ceil(col.items.length / PAGE_SIZE));
              const colPage = Math.min(colPages[col.key] || 1, totalPages);
              const visible = col.items.slice(
                (colPage - 1) * PAGE_SIZE,
                colPage * PAGE_SIZE,
              );
              return (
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
                    visible.map((doc) => {
                      const date = doc.uploaded_at
                        ? new Date(doc.uploaded_at).toLocaleDateString("pt-BR")
                        : "—";
                      const versionsCount = doc.versions_count ?? 0;
                      const latest = doc.latest_version;
                      const typeLabel = TYPE_LABELS[doc.category] || doc.category;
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
                            {typeLabel && (
                              <span className="kb-card-type">{typeLabel}</span>
                            )}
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
                {totalPages > 1 && (
                  <div className="kb-col-pager" aria-label={`Páginas de ${col.label}`}>
                    {Array.from({ length: totalPages }, (_, i) => {
                      const p = i + 1;
                      const active = p === colPage;
                      return (
                        <button
                          key={p}
                          type="button"
                          className={`kb-dot ${active ? "kb-dot--active" : ""}`}
                          onClick={() => setColPage(col.key, p)}
                          aria-label={`Página ${p} de ${totalPages}`}
                          aria-current={active || undefined}
                          title={`Página ${p}`}
                        />
                      );
                    })}
                  </div>
                )}
              </div>
              );
            })}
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
