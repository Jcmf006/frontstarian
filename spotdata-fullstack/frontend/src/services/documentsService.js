import api from "./api.js";

export const documentsService = {
  async list(params = {}) {
    const { category = null, limit = 50, offset = 0 } = params;
    const { data } = await api.get("/documents", {
      params: { ...(category ? { category } : {}), limit, offset },
    });

    return data;
  },

  async get(id) {
    const { data } = await api.get(`/documents/${id}`);

    return data;
  },

  async remove(id) {
    const { data } = await api.delete(`/documents/${id}`);

    return data;
  },

  async upload(file, fileName = null) {
    const form = new FormData();
    form.append("file", file);
    if (fileName) form.append("file_name", fileName);

    const { data } = await api.post("/documents/upload", form);

    return data;
  },

  async ingestText(text, fileName = "plain-text") {
    const form = new FormData();
    form.append("text", text);
    form.append("file_name", fileName);

    const { data } = await api.post("/documents/text", form);

    return data;
  },

  async search(q, nResults = 5) {
    const { data } = await api.get("/documents/search", {
      params: { q, n_results: nResults },
    });

    return data;
  },

  downloadUrl(id, versionNumber = null) {
    return versionNumber
      ? `/api/documents/${id}/versions/${versionNumber}/download`
      : `/api/documents/${id}/download`;
  },

  async download(id, versionNumber = null) {
    const path = versionNumber
      ? `/documents/${id}/versions/${versionNumber}/download`
      : `/documents/${id}/download`;
    const { data } = await api.get(path, { responseType: "blob" });

    return data;
  },
};
