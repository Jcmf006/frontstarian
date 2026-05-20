import { useCallback, useRef, useState } from "react";
import { chatsService } from "../services";
import { extractErrorMessage } from "../helpers/errors.js";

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
    id: m.id ?? `${idx}-${Date.now()}`,
    role: backendRoleToLocal(m.role),
    content: m.content ?? "",
    citations: Array.isArray(m.citations) ? m.citations : [],
  }));
}

export function useChatLogic({ onChatCreated, toast } = {}) {
  const [messages, setMessages] = useState([]);
  const [typing, setTyping]     = useState(false);
  const [chatId, setChatId]     = useState(null);

  const chatIdRef = useRef(null);
  chatIdRef.current = chatId;

  const addMsg = useCallback((content, role, extras = {}) => {
    setMessages((p) => [
      ...p,
      { id: Date.now() + Math.random(), role, content, ...extras },
    ]);
  }, []);

  const sendText = useCallback(async (input) => {
    const { html, plain } = htmlToPlain(input);
    if (!plain) return;

    addMsg(html, "user");
    setTyping(true);
    try {
      const res = await chatsService.sendMessage({
        question: plain,
        chat_id: chatIdRef.current,
      });
      const wasNew    = !chatIdRef.current;
      const newChatId = res.chat_id ?? chatIdRef.current;
      if (newChatId && newChatId !== chatIdRef.current) {
        setChatId(newChatId);
        chatIdRef.current = newChatId;
      }
      const answer    = res.answer ?? "Sem resposta.";
      const citations = Array.isArray(res.citations) ? res.citations : [];
      addMsg(answer, "ai", { citations });
      if (wasNew && newChatId && onChatCreated) onChatCreated(newChatId);
    } catch (err) {
      toast?.(extractErrorMessage(err), "error");
      addMsg(
        "Não consegui processar sua mensagem agora. Tente novamente em instantes.",
        "ai",
      );
    } finally {
      setTyping(false);
    }
  }, [addMsg, onChatCreated, toast]);

  const selectChat = useCallback((detail) => {
    setMessages(mapBackendMessages(detail?.messages));
    setChatId(detail?.id ?? null);
    chatIdRef.current = detail?.id ?? null;
  }, []);

  const resetChat = useCallback(() => {
    setMessages([]);
    setChatId(null);
    chatIdRef.current = null;
  }, []);

  return {
    messages,
    typing,
    chatId,
    sendText,
    selectChat,
    resetChat,
  };
}
