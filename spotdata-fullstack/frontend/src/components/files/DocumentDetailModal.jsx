import { useEffect, useState } from "react";
import { documentsService } from "../../services";
import { extractErrorMessage } from "../../helpers/errors.js";
import { formatBytes, formatDateTime } from "../../helpers/format.js";
import { triggerBrowserDownload } from "../../helpers/download.js";
import { useConfirm } from "../feedback/ConfirmDialog.jsx";
import { useAuth } from "../../auth/AuthContext.jsx";
import { canManageDocuments } from "../../helpers/roles.js";

function mergeDefined(base, extra) {
  const out = { ...base };
  if (!extra) return out;
  for (const key of Object.keys(extra)) {
    const value = extra[key];
    if (value === null || value === undefined) continue;
    if (typeof value === "string" && !value.trim()) continue;
    out[key] = value;
  }
  return out;
}

export function DocumentDetailModal({ doc, onClose, onDeleted, toast }) {
  const [extra, setExtra]                   = useState(null);
  const [loading, setLoading]               = useState(true);
  const [downloadingVer, setDownloadingVer] = useState(null);
  const [deleting, setDeleting]             = useState(false);
  const confirm                             = useConfirm();
  const { user }                            = useAuth();
  const canManage                           = canManageDocuments(user?.role);

  useEffect(() => {
    if (!doc?.id) return;
    let cancelled = false;
    setLoading(true);
    documentsService.get(doc.id)
      .then((data) => { if (!cancelled) setExtra(data); })
      .catch((err) => toast?.(extractErrorMessage(err, "Não foi possível carregar o documento."), "error"))
      .finally(() => { if (!cancelled) setLoading(false); });
    return () => { cancelled = true; };
  }, [doc?.id, toast]);

  const detail = mergeDefined(doc || {}, extra);

  function buildDownloadName(versionNumber) {
    const base = detail.file_name || `documento-${detail.id}`;
    if (!versionNumber) return base;
    const dot = base.lastIndexOf(".");
    if (dot <= 0) return `${base} (v${versionNumber})`;
    return `${base.slice(0, dot)} (v${versionNumber})${base.slice(dot)}`;
  }

  async function handleDownload(versionNumber) {
    try {
      setDownloadingVer(versionNumber ?? "latest");
      const blob = await documentsService.download(detail.id, versionNumber);
      triggerBrowserDownload(blob, buildDownloadName(versionNumber));
    } catch (err) {
      toast?.(extractErrorMessage(err, "Não foi possível baixar o arquivo."), "error");
    } finally {
      setDownloadingVer(null);
    }
  }

  async function handleDelete() {
    if (!detail?.id || !canManage) return;
    const name = detail.file_name || "este documento";
    const ok = await confirm({
      title:        "Excluir documento",
      message:      `Tem certeza que deseja excluir "${name}"? Todas as versões e referências serão removidas. Esta ação não pode ser desfeita.`,
      confirmLabel: "Excluir",
      cancelLabel:  "Cancelar",
      variant:      "danger",
    });
    if (!ok) return;
    setDeleting(true);
    try {
      await documentsService.remove(detail.id);
      toast?.(`Documento "${name}" excluído.`, "success");
      onDeleted?.(detail.id);
      onClose?.();
    } catch (err) {
      toast?.(extractErrorMessage(err, "Não foi possível excluir o documento."), "error");
      setDeleting(false);
    }
  }

  const rawVersions = Array.isArray(detail?.versions) ? [...detail.versions] : [];
  rawVersions.sort((a, b) => (b.version_number ?? 0) - (a.version_number ?? 0));

  const latest      = detail?.latest_version ?? rawVersions[0]?.version_number ?? null;
  const latestEntry = rawVersions.find((v) => v.version_number === latest) || rawVersions[0];

  const totalVersions = Number(
    detail?.versions_count ?? rawVersions.length ?? (latest || 0),
  );

  const versions = rawVersions.length > 0
    ? rawVersions
    : Array.from({ length: Math.max(0, totalVersions) }, (_, i) => ({
        version_number: totalVersions - i,
        uploaded_at:    null,
        size_bytes:     null,
        synthetic:      true,
      }));

  return (
    <div
      className="modal-backdrop"
      onClick={onClose}
      role="dialog"
      aria-modal="true"
    >
      <div className="modal" onClick={(e) => e.stopPropagation()}>
        <header className="modal-header">
          <div className="modal-title-wrap">
            <span className="modal-icon">📄</span>
            <h2 className="modal-title">
              {loading ? "Carregando…" : (detail?.file_name || "Documento")}
            </h2>
          </div>
          <button className="icon-btn" onClick={onClose} aria-label="Fechar">
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" aria-hidden="true">
              <line x1="6" y1="6" x2="18" y2="18" />
              <line x1="6" y1="18" x2="18" y2="6" />
            </svg>
          </button>
        </header>

        {!detail.id ? (
          <div className="modal-body">
            <p className="modal-empty">Não foi possível carregar os dados.</p>
          </div>
        ) : (
          <div className="modal-body">
            <div className="doc-meta">
              <div className="doc-meta-row">
                <div className="doc-meta-label">Nome</div>
                <div className="doc-meta-value">{detail.file_name || "—"}</div>
              </div>
              <div className="doc-meta-row">
                <div className="doc-meta-label">Categoria</div>
                <div className="doc-meta-value">{detail.category || "—"}</div>
              </div>
              <div className="doc-meta-row">
                <div className="doc-meta-label">ID</div>
                <div className="doc-meta-value doc-meta-mono">{detail.id || "—"}</div>
              </div>
              <div className="doc-meta-row">
                <div className="doc-meta-label">Enviado em</div>
                <div className="doc-meta-value">{formatDateTime(detail.uploaded_at)}</div>
              </div>
              <div className="doc-meta-row">
                <div className="doc-meta-label">Versão atual</div>
                <div className="doc-meta-value">
                  v{latest ?? "?"}
                  {latestEntry?.size_bytes ? ` · ${formatBytes(latestEntry.size_bytes)}` : ""}
                  {loading && <span className="doc-meta-loading"> · carregando versões…</span>}
                </div>
              </div>
              {(detail.versions_count != null || versions.length > 0) && (
                <div className="doc-meta-row">
                  <div className="doc-meta-label">Total de versões</div>
                  <div className="doc-meta-value">{versions.length || detail.versions_count || 1}</div>
                </div>
              )}
              {detail.source_name && (
                <div className="doc-meta-row">
                  <div className="doc-meta-label">Fonte</div>
                  <div className="doc-meta-value">{detail.source_name}</div>
                </div>
              )}
              {detail.mime_type && (
                <div className="doc-meta-row">
                  <div className="doc-meta-label">Tipo</div>
                  <div className="doc-meta-value doc-meta-mono">{detail.mime_type}</div>
                </div>
              )}
            </div>

            <details className="doc-raw">
              <summary>Ver todos os campos retornados</summary>
              <pre className="doc-raw-json">{JSON.stringify(detail, null, 2)}</pre>
            </details>

            {versions.length > 0 && (
              <section className="doc-versions">
                <h3 className="doc-versions-title">
                  Baixar versão específica
                </h3>
                <ul className="doc-versions-list">
                  {versions.map((v) => (
                    <li className="doc-version" key={v.id ?? v.version_number}>
                      <div className="doc-version-info">
                        <span className="file-ver-num">v{v.version_number}</span>
                        {v.version_number === latest && (
                          <span className="file-ver-latest">LATEST</span>
                        )}
                        {v.uploaded_at && (
                          <span className="doc-version-date">
                            {formatDateTime(v.uploaded_at)}
                          </span>
                        )}
                        {v.size_bytes != null && (
                          <span className="doc-version-size">{formatBytes(v.size_bytes)}</span>
                        )}
                      </div>
                      <button
                        type="button"
                        className="doc-version-download"
                        onClick={() => handleDownload(v.version_number)}
                        disabled={downloadingVer != null}
                        aria-label={`Baixar v${v.version_number}`}
                      >
                        {downloadingVer === v.version_number ? (
                          <span className="spinner" />
                        ) : "⤓"}
                        <span>Baixar v{v.version_number}</span>
                      </button>
                    </li>
                  ))}
                </ul>
              </section>
            )}
          </div>
        )}

        <footer className="modal-footer">
          {canManage && (
            <button
              type="button"
              className="modal-btn modal-btn--danger"
              onClick={handleDelete}
              disabled={loading || !detail?.id || deleting || downloadingVer != null}
            >
              {deleting ? <span className="spinner" /> : "🗑"}
              <span>{deleting ? "Excluindo…" : "Excluir"}</span>
            </button>
          )}
          <button type="button" className="modal-btn modal-btn--ghost" onClick={onClose} disabled={deleting}>
            Fechar
          </button>
          <button
            type="button"
            className="modal-btn modal-btn--primary"
            onClick={() => handleDownload(null)}
            disabled={loading || !detail || downloadingVer != null || deleting}
          >
            {downloadingVer === "latest" ? <span className="spinner" /> : "⤓"}
            <span>{downloadingVer === "latest" ? "Baixando…" : "Baixar versão atual"}</span>
          </button>
        </footer>
      </div>
    </div>
  );
}
