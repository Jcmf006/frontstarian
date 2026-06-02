import { useEffect, useRef, useState } from "react";
import { categoriesService, documentsService } from "../../services";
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
  const [categories, setCategories] = useState([]);
  const [categoryId, setCategoryId] = useState("");
  const [catsLoading, setCatsLoading] = useState(true);
  const inputRef = useRef();

  useEffect(() => {
    let cancelled = false;
    categoriesService
      .list()
      .then((cats) => {
        if (cancelled) return;
        const list = Array.isArray(cats) ? cats : cats?.items ?? [];
        setCategories(list);
        if (list.length) setCategoryId((prev) => prev || list[0].id);
      })
      .catch((e) => {
        if (!cancelled) toast(extractErrorMessage(e), "error");
      })
      .finally(() => {
        if (!cancelled) setCatsLoading(false);
      });
    return () => {
      cancelled = true;
    };
  }, []);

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
    if (!categoryId) { toast("Selecione uma categoria", "error"); return; }
    setLoading(true);
    try {
      const res = await documentsService.upload(file, sourceName || file.name, categoryId);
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

  const openPicker = () => inputRef.current?.click();
  const clearFile  = (e) => {
    e.stopPropagation();
    setFile(null);
    setSourceName("");
    if (inputRef.current) inputRef.current.value = "";
  };

  return (
    <div className={`upload-form ${loading ? "upload-form--loading" : ""}`}>
      <input
        ref={inputRef}
        type="file"
        accept={ACCEPT_ATTR}
        style={{ display: "none" }}
        onChange={(e) => handleFile(e.target.files[0])}
        disabled={loading}
      />

      <div
        className={`dropzone ${drag ? "dropzone--active" : ""} ${file ? "dropzone--filled" : ""}`}
        onDragOver={(e) => { if (!loading) { e.preventDefault(); setDrag(true); } }}
        onDragLeave={() => setDrag(false)}
        onDrop={loading ? undefined : handleDrop}
      >
        {file ? (
          <div className="dropzone-file">
            <span className="dropzone-file-icon">📄</span>
            <div className="dropzone-file-info">
              <span className="dropzone-filename">{file.name}</span>
              <span className="dropzone-size">{(file.size / 1024).toFixed(1)} KB</span>
            </div>
            <button
              type="button"
              className="dropzone-clear"
              onClick={clearFile}
              aria-label="Remover arquivo"
              disabled={loading}
            >
              ×
            </button>
          </div>
        ) : (
          <div className="dropzone-placeholder">
            <span className="dropzone-icon">📁</span>
            <span className="dropzone-hint">Arraste o arquivo aqui ou</span>
            <button
              type="button"
              className="dropzone-pick-btn"
              onClick={openPicker}
              disabled={loading}
            >
              Selecionar arquivo
            </button>
            <span className="dropzone-types">PDF · DOC · DOCX · PNG · JPG · TXT · MD</span>
          </div>
        )}
      </div>

      <label className="upload-label">
        <span>Categoria</span>
        <select
          className="input"
          value={categoryId}
          onChange={(e) => setCategoryId(e.target.value)}
          disabled={loading || catsLoading || categories.length === 0}
        >
          {catsLoading ? (
            <option value="">Carregando categorias…</option>
          ) : categories.length === 0 ? (
            <option value="">Nenhuma categoria disponível</option>
          ) : (
            categories.map((c) => (
              <option key={c.id} value={c.id}>{c.name}</option>
            ))
          )}
        </select>
      </label>

      {!catsLoading && categories.length === 0 && (
        <p className="upload-note" style={{ color: "#d98b00", fontSize: "0.85rem" }}>
          Você não está vinculado a nenhuma categoria. Peça a um admin para
          conceder acesso antes de enviar arquivos.
        </p>
      )}

      <label className="upload-label">
        <span>Nome da fonte</span>
        <input
          className="input"
          placeholder="ex: relatorio-q1.pdf"
          value={sourceName}
          onChange={(e) => setSourceName(e.target.value)}
          disabled={loading}
        />
      </label>

      <button
        type="button"
        className="upload-submit"
        onClick={submit}
        disabled={loading || !file || !categoryId}
      >
        {loading ? <span className="spinner" /> : null}
        {loading ? "Enviando…" : "Enviar documento"}
      </button>

      {loading && (
        <div className="upload-overlay" aria-live="polite">
          <span className="spinner spinner--lg" />
          <span>Indexando documento…</span>
        </div>
      )}
    </div>
  );
}
