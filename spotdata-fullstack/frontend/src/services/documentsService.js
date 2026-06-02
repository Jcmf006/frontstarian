import api from "./api.js";

const IMAGE_EXTENSIONS = new Set([".png", ".jpg", ".jpeg", ".gif", ".webp", ".bmp"]);

function detectUploadKind(file) {
  if (!file) return "file";
  const type = file.type || "";
  if (type.startsWith("image/")) return "image";
  const name = file.name || "";
  const dot  = name.lastIndexOf(".");
  if (dot >= 0) {
    const ext = name.slice(dot).toLowerCase();
    if (IMAGE_EXTENSIONS.has(ext)) return "image";
  }
  return "file";
}

export const documentsService = {
  async list(params = {}) {
    const { categoryId = null, limit = 50, offset = 0 } = params;
    const { data } = await api.get("/documents", {
      params: { ...(categoryId ? { category_id: categoryId } : {}), limit, offset },
    });

    return data;
  },

  async get(id) {
    const { data } = await api.get(`/documents/${id}`);

    return data;
  },

  async upload(file, fileName = null, categoryId = null) {
    const kind = detectUploadKind(file);
    const form = new FormData();
    form.append("kind", kind);
    form.append("file", file);
    if (categoryId) form.append("category_id", categoryId);
    if (fileName) form.append("file_name", fileName);

    const { data } = await api.post("/documents/upload", form, {
      headers: { "Content-Type": "multipart/form-data" },
    });

    return data;
  },

  async download(id, versionNumber = null) {
    const path = versionNumber
      ? `/documents/${id}/versions/${versionNumber}/download`
      : `/documents/${id}/download`;
    const { data } = await api.get(path, { responseType: "blob" });

    return data;
  },

  async remove(id) {
    const { data } = await api.delete(`/documents/${id}`);

    return data;
  },
};
