import { useState } from "react";
import { INITIAL_MESSAGE } from "../constants/chat.js";

export function useChatLogic() {
  const [messages, setMessages] = useState([INITIAL_MESSAGE]);
  const [typing, setTyping]     = useState(false);
  const [mode, setMode]         = useState(null); // "search" | "upload" | "text" | "list" | null

  const addMsg = (content, role) => {
    setMessages((p) => [...p, { id: Date.now() + Math.random(), role, content }]);
  };

  const aiReply = (content) => {
    setTyping(true);
    setTimeout(() => {
      setTyping(false);
      addMsg(content, "ai");
      setMode(null);
    }, 700);
  };

  const sendText = (input) => {
    // Aceita tanto string simples quanto HTML vindo do editor Tiptap.
    const isHtml = typeof input === "string" && /<[a-z][^>]*>/i.test(input);
    const html = isHtml ? input : `<p>${input}</p>`;
    const plain = isHtml
      ? input.replace(/<[^>]+>/g, " ").replace(/\s+/g, " ").trim()
      : input.trim();
    if (!plain) return;

    addMsg(html, "user");

    if (/upload|arquivo|enviar|anexar/i.test(plain)) {
      aiReply("Claro! Use o painel abaixo para selecionar o arquivo:");
      setMode("upload");
    } else if (/index|texto|ingest/i.test(plain)) {
      aiReply("Perfeito! Cole o texto abaixo e eu processo pra você:");
      setMode("text");
    } else if (/busca|procur|encontr|search/i.test(plain)) {
      aiReply("Tudo certo! Use o campo abaixo para buscar nos documentos indexados:");
      setMode("search");
    } else if (/list|listar|versão|versoes|documentos|todos/i.test(plain)) {
      aiReply("Aqui estão os documentos indexados:");
      setMode("list");
    } else {
      aiReply(
        `Não entendi muito bem. Posso <strong>buscar documentos</strong>, <strong>indexar textos</strong> ou receber <strong>uploads</strong>. O que prefere?`
      );
    }
  };

  const onSuggestion = (action) => {
    const labels = {
      search: "quero buscar um documento",
      upload: "quero fazer upload",
      text:   "quero indexar um texto",
      list:   "listar todos os documentos",
    };
    sendText(labels[action]);
  };

  const onResult = (content) => {
    addMsg(content, "ai");
    setMode(null);
  };

  return { messages, typing, mode, sendText, onSuggestion, onResult };
}
