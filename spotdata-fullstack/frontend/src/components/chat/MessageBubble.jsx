import { useMemo } from "react";
import { hasCustomCardMarkup, sanitizeViaTiptap } from "../../lib/tiptap.js";

export function MessageBubble({ content }) {
  // Memoiza a sanitização por conteúdo: nunca reprocessa a mesma mensagem
  // duas vezes nem cria um editor por bubble.
  const html = useMemo(() => {
    if (!content) return "";
    return hasCustomCardMarkup(content) ? content : sanitizeViaTiptap(content);
  }, [content]);

  return <div className="bubble" dangerouslySetInnerHTML={{ __html: html }} />;
}
