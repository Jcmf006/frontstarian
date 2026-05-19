import { useRef, useState } from "react";
import { documentsService } from "../../services";
import { extractErrorMessage } from "../../helpers/errors.js";

const ALLOWED_EXTENSIONS = [".pdf", ".png", ".jpg", ".jpeg", ".txt", ".md", ".doc", ".docx"];
const ACCEPT_ATTR = ALLOWED_EXTENSIONS.join(",");
const MAX_UPLOAD_BYTES = 15 * 1024 * 1024;

function getExtension(fileName) {
  if (!fileName || !fileName.includes(".")) return "";
  return "." + fileName.split(".").pop().toLowerCase();
}

export function UploadSection({ onResult, toast }) {
  const [file, setFile] = useState(null);
  const [sourceName, setSourceName] = useState("");
  const [loading, setLoading] = useState(false);
  const [drag, setDrag] = useState(false);
  const inputRef = useRef();

  const handleFile = (f) => {
    if (!f) return;
    const ext = getExtension(f.name);
    if (!ALLOWED_EXTENSIONS.includes(ext)) {
      toast(
        `Extensão "${ext || "?"}" não suportada. Aceitos: ${ALLOWED_EXTENSIONS.join(", ")}`,
        "error",
      );
      return;
    }
    if (f.size > MAX_UPLOAD_BYTES) {
      toast(`Arquivo excede o limite de ${MAX_UPLOAD_BYTES / (1024 * 1024)}MB.`, "error");
      return;
    }
    setFile(f);
    if (!sourceName) setSourceName(f.name);
  };

  const handleDrop = (e) => {
    e.preventDefault();
    setDrag(false);
    handleFile(e.dataTransfer.files[0]);
  };

  const submit = async () => {
    if (!file) { toast("Selecione um arquivo", "error"); return; }
    setLoading(true);
    try {
      const res = await documentsService.upload(file, sourceName || file.name);
      const docId = res.document_id ?? res.id ?? res.version?.id;
      const versionNum = res.version?.version_number;
      const versionInfo = versionNum ? ` · versão <strong>v${versionNum}</strong>` : "";
      const idTag = docId ? `ID: <strong>${String(docId).slice(0, 8)}…</strong>` : "fonte registrada";
      onResult(
        `Arquivo <strong>${file.name}</strong> indexado com sucesso!\n\n${idTag}${versionInfo}. Quer fazer uma busca agora?`
      );
      setFile(null);
      setSourceName("");
    } catch (e) {
      toast(extractErrorMessage(e), "error");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div style={{ display: "flex", flexDirection: "column", gap: "14px" }}>
      <div
        className={`dropzone ${drag ? "dropzone--active" : ""} ${file ? "dropzone--filled" : ""}`}
        onDragOver={(e) => { e.preventDefault(); setDrag(true); }}
        onDragLeave={() => setDrag(false)}
        onDrop={handleDrop}
        onClick={() => inputRef.current.click()}
      >
        <input
          ref={inputRef}
          type="file"
          accept={ACCEPT_ATTR}
          style={{ display: "none" }}
          onChange={(e) => handleFile(e.target.files[0])}
        />
        {file ? (
          <div className="dropzone-file">
            <span>📄</span>
            <span className="dropzone-filename">{file.name}</span>
            <span className="dropzone-size">{(file.size / 1024).toFixed(1)} KB</span>
          </div>
        ) : (
          <div className="dropzone-placeholder">
            <span className="dropzone-hint">arraste ou clique para selecionar</span>
            <span className="dropzone-types">PDF · DOC · DOCX · PNG · JPG · TXT · MD</span>
          </div>
        )}
      </div>

      <input
        className="input"
        placeholder="nome da fonte (ex: relatorio-q1.pdf)"
        value={sourceName}
        onChange={(e) => setSourceName(e.target.value)}
      />

      <button
        className="send-btn"
        style={{ width: "100%", borderRadius: "8px", padding: "10px", fontSize: "13px" }}
        onClick={submit}
        disabled={loading || !file}
      >
        {loading ? <span className="spinner" /> : null}
        {loading ? "processando…" : "enviar documento"}
      </button>
    </div>
  );
}
