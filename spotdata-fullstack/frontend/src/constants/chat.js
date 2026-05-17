export const INITIAL_CHATS = [
  { id: 1, title: "Busca relatório Q1" },
  { id: 2, title: "Upload manual produto" },
  { id: 3, title: "Indexar dados de vendas" },
];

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
