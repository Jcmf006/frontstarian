import { useEffect, useState } from "react";
import { documentsService } from "../../services";
import { extractErrorMessage } from "../../helpers/errors.js";

function formatBytes(bytes) {
  if (!bytes && bytes !== 0) return "—";
  const units = ["B", "KB", "MB", "GB"];
  let v = bytes;
  let i = 0;
  while (v >= 1024 && i < units.length - 1) {
    v /= 1024;
    i++;
  }
  return `${v.toFixed(v >= 10 || i === 0 ? 0 : 1)} ${units[i]}`;
}

function formatDateTime(value) {
  if (!value) return "—";
  const d = new Date(value);
  if (Number.isNaN(d.getTime())) return "—";
  return d.toLocaleString("pt-BR", {
    day: "2-digit",
    month: "short",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });
}

function triggerBrowserDownload(blob, filename) {
  const url = URL.createObjectURL(blob);
  const a   = document.createElement("a");
  a.href     = url;
  a.download = filename || "arquivo";
  document.body.appendChild(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 0);
}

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

export function DocumentDetailModal({ doc, onClose, toast }) {
  const [extra, setExtra]                   = useState(null);
  const [loading, setLoading]               = useState(true);
  const [downloadingVer, setDownloadingVer] = useState(null);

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

  async function handleDownload(versionNumber) {
    try {
      setDownloadingVer(versionNumber ?? "latest");
      const blob     = await documentsService.download(detail.id, versionNumber);
      const filename = detail.file_name || `documento-${detail.id}`;
      triggerBrowserDownload(blob, filename);
    } catch (err) {
      toast?.(extractErrorMessage(err, "Não foi possível baixar o arquivo."), "error");
    } finally {
      setDownloadingVer(null);
    }
  }

  const versions = Array.isArray(detail?.versions) ? [...detail.versions] : [];
  versions.sort((a, b) => (b.version_number ?? 0) - (a.version_number ?? 0));
  const latest      = detail?.latest_version ?? versions[0]?.version_number;
  const latestEntry = versions.find((v) => v.version_number === latest) || versions[0];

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
          <button className="icon-btn" onClick={onClose} aria-label="Fechar">×</button>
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

            {versions.length > 1 && (
              <section className="doc-versions">
                <h3 className="doc-versions-title">Histórico de versões</h3>
                <ul className="doc-versions-list">
                  {versions.map((v) => (
                    <li className="doc-version" key={v.id ?? v.version_number}>
                      <div className="doc-version-info">
                        <span className="file-ver-num">v{v.version_number}</span>
                        {v.version_number === latest && (
                          <span className="file-ver-latest">LATEST</span>
                        )}
                        <span className="doc-version-date">
                          {formatDateTime(v.uploaded_at)}
                        </span>
                        {v.size_bytes != null && (
                          <span className="doc-version-size">{formatBytes(v.size_bytes)}</span>
                        )}
                      </div>
                      <button
                        type="button"
                        className="doc-version-download"
                        onClick={() => handleDownload(v.version_number)}
                        disabled={downloadingVer != null}
                      >
                        {downloadingVer === v.version_number ? (
                          <span className="spinner" />
                        ) : "⤓"}
                        <span>Baixar</span>
                      </button>
                    </li>
                  ))}
                </ul>
              </section>
            )}
          </div>
        )}

        <footer className="modal-footer">
          <button type="button" className="modal-btn modal-btn--ghost" onClick={onClose}>
            Fechar
          </button>
          <button
            type="button"
            className="modal-btn modal-btn--primary"
            onClick={() => handleDownload(null)}
            disabled={loading || !detail || downloadingVer != null}
          >
            {downloadingVer === "latest" ? <span className="spinner" /> : "⤓"}
            <span>{downloadingVer === "latest" ? "Baixando…" : "Baixar versão atual"}</span>
          </button>
        </footer>
      </div>
    </div>
  );
}
