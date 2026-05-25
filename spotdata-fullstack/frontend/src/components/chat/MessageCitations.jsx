import { Link } from "react-router-dom";

export function MessageCitations({ citations }) {
  if (!citations?.length) return null;

  return (
    <div className="msg-citations">
      <div className="msg-citations-title">Fontes</div>
      <ul className="msg-citations-list">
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
    </div>
  );
}
