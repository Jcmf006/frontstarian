import { useCallback, useRef, useState } from "react";
import { chatsService } from "../services";
import { extractErrorMessage } from "../helpers/errors.js";

const EMPTY_STATUSES = new Set(["insufficient_information", "not_found"]);

function normalizeStreamContent(text) {
  return text.replace(/\\\n/g, "\n\n").replace(/\\/g, "\n");
}

function htmlToPlain(input) {
  const isHtml = typeof input === "string" && /<[a-z][^>]*>/i.test(input);
  const plain = isHtml
    ? input.replace(/<[^>]+>/g, " ").replace(/\s+/g, " ").trim()
    : (input ?? "").trim();
  const html = isHtml ? input : `<p>${plain}</p>`;
  return { html, plain };
}

function backendRoleToLocal(role) {
  return role === "assistant" ? "ai" : "user";
}

function mapBackendMessages(messages) {
  if (!Array.isArray(messages)) return [];
  return messages.map((m, idx) => ({
    id:        m.id ?? `${idx}-${Date.now()}`,
    role:      backendRoleToLocal(m.role),
    content:   m.content ?? "",
    citations: Array.isArray(m.citations) ? m.citations : [],
  }));
}

export function useChatLogic({ onChatCreated, toast } = {}) {
  const [messages, setMessages] = useState([]);
  const [busy, setBusy]         = useState(false);

  const chatIdRef = useRef(null);

  const addMsg = useCallback((content, role, extras = {}) => {
    setMessages((p) => [
      ...p,
      { id: Date.now() + Math.random(), role, content, ...extras },
    ]);
  }, []);

  const updateMsg = useCallback((id, patch) => {
    setMessages((p) => p.map((m) => (m.id === id ? { ...m, ...patch } : m)));
  }, []);

  const setCitations = useCallback((id, citations) => {
    const safe = Array.isArray(citations) ? citations : [];
    setMessages((p) => p.map((m) => (m.id === id ? { ...m, citations: safe } : m)));
  }, []);

  const sendText = useCallback(async (input, categoryId = null) => {
    if (busy) return;
    const { html, plain } = htmlToPlain(input);
    if (!plain) return;

    // Category is bound to the chat at creation time, so only send it for a new chat.
    const isNewChat = !chatIdRef.current;

    addMsg(html, "user");

    const aiId = Date.now() + Math.random() + 1;
    setMessages((p) => [
      ...p,
      { id: aiId, role: "ai", content: "", citations: [], streaming: true },
    ]);
    setBusy(true);

    let accumulated = "";
    let streamError = null;

    try {
      await chatsService.sendMessageStream({
        question: plain,
        chat_id:  chatIdRef.current,
        category_id: isNewChat ? categoryId : null,
        onMeta: (meta) => {
          const wasNew = !chatIdRef.current;
          const newId  = meta?.chat_id ?? chatIdRef.current;
          if (newId && newId !== chatIdRef.current) {
            chatIdRef.current = newId;
            if (wasNew && onChatCreated) {
              onChatCreated({
                id:        newId,
                title:     meta?.title,
                folder_id: meta?.folder_id ?? null,
                question:  plain,
              });
            }
          }
        },
        onToken: (chunk) => {
          if (!chunk) return;
          accumulated += chunk;
          updateMsg(aiId, { content: normalizeStreamContent(accumulated) });
        },
        onCitations: (citations) => {
          setCitations(aiId, citations);
        },
        onError: (err) => {
          streamError = err;
          toast?.(err?.message || "Erro ao gerar resposta.", "error");
          updateMsg(aiId, {
            content: accumulated ? normalizeStreamContent(accumulated) : "",
            streaming: false,
          });
        },
        onDone: (done) => {
          if (done?.status && EMPTY_STATUSES.has(done.status)) {
            updateMsg(aiId, { content: "", streaming: false });
            return;
          }
          updateMsg(aiId, { streaming: false });
        },
      });
    } catch (err) {
      const msg = streamError?.message || extractErrorMessage(err);
      toast?.(msg, "error");
      updateMsg(aiId, {
        content: accumulated ? normalizeStreamContent(accumulated) : "",
        streaming: false,
      });
    } finally {
      setBusy(false);
    }
  }, [addMsg, busy, onChatCreated, setCitations, toast, updateMsg]);

  const selectChat = useCallback((detail) => {
    setMessages(mapBackendMessages(detail?.messages));
    chatIdRef.current = detail?.id ?? null;
  }, []);

  const resetChat = useCallback(() => {
    setMessages([]);
    chatIdRef.current = null;
  }, []);

  return {
    messages,
    busy,
    sendText,
    selectChat,
    resetChat,
  };
}
