import api from "./api.js";
import { useStreamReader } from "../helpers/useStreamReader.js";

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

  async sendMessageStream({ question, chat_id = null, category_id = null, onMeta, onToken, onCitations, onDone, onError }) {
    const body = { question };
    if (chat_id) body.chat_id = chat_id;
    // category_id only matters when starting a new chat; the backend ignores it otherwise.
    if (category_id) body.category_id = category_id;

    const response = await api.post("/chats/messages", body, {
      headers: { Accept: "text/event-stream" },
      responseType: "stream",
      adapter: "fetch",
      __skipLoading: true,
    });

    let buffer = "";

    const dispatch = (line) => {
      const trimmed = line.trim();
      if (!trimmed) return;
      let event;
      try { event = JSON.parse(trimmed); } catch { return; }
      switch (event?.type) {
        case "meta":      onMeta?.(event);                                    break;
        case "token":     onToken?.(event.content ?? "");                     break;
        case "citations": onCitations?.(Array.isArray(event.citations) ? event.citations : []); break;
        case "done":      onDone?.(event);                                    break;
        case "error":     onError?.(event);                                   break;
      }
    };

    await useStreamReader({
      response: response.data,
      onData: (chunk) => {
        buffer += chunk;
        let nl;
        while ((nl = buffer.indexOf("\n")) !== -1) {
          dispatch(buffer.slice(0, nl));
          buffer = buffer.slice(nl + 1);
        }
      },
      onDone: () => {
        if (buffer.trim()) dispatch(buffer);
      },
    });
  },
};
