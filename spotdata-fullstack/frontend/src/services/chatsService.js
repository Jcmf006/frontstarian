import api from "./api.js";

export const chatsService = {
  async list(folderId = null) {
    const { data } = await api.get("/chats", {
      params: folderId ? { folder_id: folderId } : {},
    });

    return data;
  },

  async get(id) {
    const { data } = await api.get(`/chats/${id}`);

    return data;
  },

  async update(id, patch) {
    const { data } = await api.patch(`/chats/${id}`, patch);

    return data;
  },

  async remove(id) {
    const { data } = await api.delete(`/chats/${id}`);

    return data;
  },

  async sendMessage(payload) {
    const { question, chat_id = null } = payload;
    const body = chat_id ? { question, chat_id } : { question };
    const { data } = await api.post("/chats/messages", body);

    return data;
  },
};
