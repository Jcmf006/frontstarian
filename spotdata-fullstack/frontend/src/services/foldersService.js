import api from "./api.js";

export const foldersService = {
  async list() {
    const { data } = await api.get("/chat-folders");

    return data;
  },

  async create(payload) {
    const { name, parent_id = null } = payload;
    const { data } = await api.post("/chat-folders", { name, parent_id });

    return data;
  },

  async update(id, patch) {
    const { data } = await api.put(`/chat-folders/${id}`, patch);

    return data;
  },

  async remove(id) {
    const { data } = await api.delete(`/chat-folders/${id}`);

    return data;
  },
};
