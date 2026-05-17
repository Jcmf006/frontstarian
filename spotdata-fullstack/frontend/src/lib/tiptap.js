import { generateHTML, generateJSON } from "@tiptap/core";
import StarterKit from "@tiptap/starter-kit";

export const TIPTAP_EXTENSIONS = [StarterKit];

export const STRUCTURAL_NODES = new Set([
  "listItem", "orderedList", "bulletList",
  "blockquote", "codeBlock", "taskItem", "taskList",
]);

// Mensagens com markup de card (renderizado no servidor) precisam ignorar o
// Tiptap — o StarterKit remove tags/classes desconhecidas.
const CARD_SELECTOR = ".result-card, .results-list";
export const hasCustomCardMarkup = (() => {
  if (typeof DOMParser === "undefined") {
    return (html = "") => /\b(result-card|results-list)\b/.test(html);
  }
  const parser = new DOMParser();
  return (html = "") => {
    if (!html) return false;
    const doc = parser.parseFromString(`<body>${html}</body>`, "text/html");
    return !!doc.body.querySelector(CARD_SELECTOR);
  };
})();

// Sanitiza o HTML da mensagem passando pelo schema do Tiptap uma única vez
// por conteúdo, sem instanciar um editor por mensagem.
export const sanitizeViaTiptap = (html) => {
  try {
    const json = generateJSON(html, TIPTAP_EXTENSIONS);
    return generateHTML(json, TIPTAP_EXTENSIONS);
  } catch {
    return html;
  }
};
