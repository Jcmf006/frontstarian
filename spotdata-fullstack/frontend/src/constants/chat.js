export const INITIAL_MESSAGE = {
  id: 0,
  role: "ai",
  content:
    "Olá! Sou o <strong>SpotData</strong>. Posso buscar documentos, indexar textos ou receber uploads de arquivos.<br/><br/>O que você precisa hoje?",
};

export const SUGGESTIONS = [
  { label: "🔍 buscar documento", action: "search" },
  { label: "📄 fazer upload",     action: "upload" },
  { label: "✏️ indexar texto",    action: "text"   },
  { label: "📋 listar arquivos",  action: "list"   },
];
