import { useCallback, useRef, useState } from "react";
import { chatsService } from "../services";
import { INITIAL_MESSAGE } from "../constants/chat.js";
import { extractErrorMessage } from "../helpers/errors.js";

const SECTION_PATTERNS = [
  { mode: "upload", regex: /upload|arquivo|enviar|anexar/i, reply: "Claro! Use o painel abaixo para selecionar o arquivo:" },
  { mode: "text",   regex: /^(quero )?indexar (um )?texto|colar texto|ingest/i, reply: "Perfeito! Cole o texto abaixo e eu processo pra você:" },
  { mode: "search", regex: /^(quero )?(buscar|procurar|encontrar|search)( um)? documento/i, reply: "Tudo certo! Use o campo abaixo para buscar nos documentos indexados:" },
  { mode: "list",   regex: /^(listar|liste|listar) (todos os )?documentos|listar arquivos/i, reply: "Aqui estão os documentos indexados:" },
];

function detectSection(plain) {
  return SECTION_PATTERNS.find((p) => p.regex.test(plain));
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
    id: m.id ?? `${idx}-${Date.now()}`,
    role: backendRoleToLocal(m.role),
    content: m.content ?? "",
    citations: Array.isArray(m.citations) ? m.citations : [],
  }));
}

export function useChatLogic({ onChatCreated, toast } = {}) {
  const [messages, setMessages] = useState([INITIAL_MESSAGE]);
  const [typing, setTyping]     = useState(false);
  const [mode, setMode]         = useState(null);
  const [chatId, setChatId]     = useState(null);

  const chatIdRef = useRef(null);
  chatIdRef.current = chatId;

  const addMsg = useCallback((content, role, extras = {}) => {
    setMessages((p) => [
      ...p,
      { id: Date.now() + Math.random(), role, content, ...extras },
    ]);
  }, []);

  const aiReply = useCallback((content) => {
    setTyping(true);
    setTimeout(() => {
      setTyping(false);
      addMsg(content, "ai");
      setMode(null);
    }, 400);
  }, [addMsg]);

  const sendText = useCallback(async (input) => {
    const { html, plain } = htmlToPlain(input);
    if (!plain) return;

    addMsg(html, "user");

    const section = detectSection(plain);
    if (section) {
      aiReply(section.reply);
      setMode(section.mode);
      return;
    }

    setTyping(true);
    try {
      const res = await chatsService.sendMessage({
        question: plain,
        chat_id: chatIdRef.current,
      });
      const wasNew = !chatIdRef.current;
      const newChatId = res.chat_id ?? chatIdRef.current;
      if (newChatId && newChatId !== chatIdRef.current) {
        setChatId(newChatId);
        chatIdRef.current = newChatId;
      }
      const answer = res.answer ?? "Sem resposta.";
      const citations = Array.isArray(res.citations) ? res.citations : [];
      addMsg(answer, "ai", { citations });
      setMode(null);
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
  }, [addMsg, aiReply, onChatCreated, toast]);

  const onSuggestion = useCallback((action) => {
    const labels = {
      search: "quero buscar um documento",
      upload: "quero fazer upload",
      text:   "quero indexar um texto",
      list:   "listar todos os documentos",
    };
    sendText(labels[action]);
  }, [sendText]);

  const onResult = useCallback((content) => {
    addMsg(content, "ai");
    setMode(null);
  }, [addMsg]);

  const selectChat = useCallback((detail) => {
    const backendMessages = mapBackendMessages(detail?.messages);
    setMessages(backendMessages.length ? backendMessages : [INITIAL_MESSAGE]);
    setChatId(detail?.id ?? null);
    chatIdRef.current = detail?.id ?? null;
    setMode(null);
  }, []);

  const resetChat = useCallback(() => {
    setMessages([INITIAL_MESSAGE]);
    setChatId(null);
    chatIdRef.current = null;
    setMode(null);
  }, []);

  return {
    messages,
    typing,
    mode,
    chatId,
    sendText,
    onSuggestion,
    onResult,
    selectChat,
    resetChat,
  };
}
