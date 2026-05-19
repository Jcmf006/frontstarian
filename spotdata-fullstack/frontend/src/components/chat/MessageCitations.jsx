const API_BASE = import.meta.env.VITE_API_BASE_URL ?? "";

function absoluteUrl(url) {
  if (!url) return null;
  if (/^https?:\/\//i.test(url)) return url;
  return `${API_BASE}${url.startsWith("/") ? "" : "/"}${url}`;
}

export function MessageCitations({ citations }) {
  if (!citations?.length) return null;

  return (
    <div className="msg-citations">
      <div className="msg-citations-title">Fontes</div>
      <ul className="msg-citations-list">
        {citations.map((c, idx) => {
          const score = typeof c.confidence_score === "number"
            ? Math.round(c.confidence_score * 100)
            : null;
          const fileName = c.file_name || "documento";
          const versionTag = c.version_number ? `v${c.version_number}` : null;
          const downloadHref = absoluteUrl(c.download_url);
          return (
            <li className="msg-citation" key={`${c.document_id || idx}-${idx}`}>
              <div className="msg-citation-header">
                {downloadHref ? (
                  <a
                    href={downloadHref}
                    target="_blank"
                    rel="noreferrer"
                    className="msg-citation-name"
                  >
                    {fileName}
                  </a>
                ) : (
                  <span className="msg-citation-name">{fileName}</span>
                )}
                {versionTag && <span className="msg-citation-version">{versionTag}</span>}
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
