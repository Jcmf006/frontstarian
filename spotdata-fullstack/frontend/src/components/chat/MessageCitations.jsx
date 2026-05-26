import { useId, useState } from "react";
import { Link } from "react-router-dom";

export function MessageCitations({ citations }) {
  const [expanded, setExpanded] = useState(false);
  const listId = useId();

  if (!citations?.length) return null;

  return (
    <div className="msg-citations">
      <button
        type="button"
        className="msg-citations-toggle"
        aria-expanded={expanded}
        aria-controls={listId}
        onClick={() => setExpanded((v) => !v)}
      >
        <svg
          className={`msg-citations-chevron ${expanded ? "open" : ""}`}
          width="16"
          height="16"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="2.5"
          strokeLinecap="round"
          strokeLinejoin="round"
          aria-hidden="true"
        >
          <polyline points="9 6 15 12 9 18" />
        </svg>
        <span className="msg-citations-title">
          Fontes <span className="msg-citations-count">({citations.length})</span>
        </span>
      </button>
      {expanded && (
        <ul className="msg-citations-list" id={listId}>
          {citations.map((c, idx) => {
            const score      = typeof c.confidence_score === "number"
              ? Math.round(c.confidence_score * 100)
              : null;
            const fileName   = c.file_name || "documento";
            const versionTag = c.version_number ? `v${c.version_number}` : null;
            const pageTag    = c.page != null ? `pág. ${c.page}` : null;
            const docId      = c.document_id;
            return (
              <li className="msg-citation" key={`${docId || idx}-${idx}`}>
                <div className="msg-citation-header">
                  {docId ? (
                    <Link
                      to={`/files?doc=${encodeURIComponent(docId)}`}
                      className="msg-citation-name"
                      title="Ver na listagem de arquivos"
                    >
                      {fileName}
                    </Link>
                  ) : (
                    <span className="msg-citation-name">{fileName}</span>
                  )}
                  {versionTag && <span className="msg-citation-version">{versionTag}</span>}
                  {pageTag && <span className="msg-citation-page">{pageTag}</span>}
                  {score !== null && (
                    <span className="msg-citation-score">{score}%</span>
                  )}
                </div>
                {c.excerpt && (
                  <div className="msg-citation-excerpt">{c.excerpt}</div>
                )}
              </li>
            );
          })}
        </ul>
      )}
    </div>
  );
}
