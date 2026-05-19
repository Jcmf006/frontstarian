import { useCallback, useEffect, useState } from "react";
import { api, chatsService } from "./services";
import { useToast } from "./hooks/useToast.js";
import { useChatLogic } from "./hooks/useChatLogic.js";
import { useAuth } from "./auth/AuthContext.jsx";
import { extractErrorMessage } from "./helpers/errors.js";
import { Sidebar } from "./components/layout/Sidebar.jsx";
import { Topbar } from "./components/layout/Topbar.jsx";
import { Messages } from "./components/chat/Messages.jsx";
import { TypingIndicator } from "./components/chat/TypingIndicator.jsx";
import { ChatInput } from "./components/chat/ChatInput.jsx";
import { SearchSection } from "./components/sections/SearchSection.jsx";
import { UploadSection } from "./components/sections/UploadSection.jsx";
import { TextSection } from "./components/sections/TextSection.jsx";
import { ListSection } from "./components/sections/ListSection.jsx";
import { FilesScreen } from "./components/files/FilesScreen.jsx";
import { Toast } from "./components/toast/Toast.jsx";

function userInitials(name = "") {
  const parts = name.trim().split(/\s+/).filter(Boolean);
  if (parts.length === 0) return "?";
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return (parts[0][0] + parts[parts.length - 1][0]).toUpperCase();
}

const SECTIONS = {
  search: SearchSection,
  upload: UploadSection,
  text:   TextSection,
  list:   ListSection,
};

const NEW_CHAT_TITLE = "Nova conversa";

export function ChatApp() {
  const { toasts, toast, remove }         = useToast();
  const { user, logout }                  = useAuth();
  const [chats, setChats]                 = useState([]);
  const [activeChatId, setActiveChatId]   = useState(null);
  const [chatTitle, setChatTitle]         = useState(NEW_CHAT_TITLE);
  const [apiStatus, setApiStatus]         = useState("checking");
  const [sidebarOpen, setSidebarOpen]     = useState(false);
  const [filesOpen, setFilesOpen]         = useState(false);
  const [loadingChat, setLoadingChat]     = useState(false);

  const refreshChats = useCallback(async () => {
    try {
      const list = await chatsService.list();
      setChats(Array.isArray(list) ? list : []);
    } catch (err) {
      const status = err?.response?.status;
      if (status && status !== 401) {
        toast(extractErrorMessage(err, "Não foi possível carregar as conversas."), "error");
      }
    }
  }, [toast]);

  const handleChatCreated = useCallback(async (newChatId) => {
    setActiveChatId(newChatId);
    try {
      const list = await chatsService.list();
      const items = Array.isArray(list) ? list : [];
      setChats(items);
      const created = items.find((c) => c.id === newChatId);
      if (created?.title) setChatTitle(created.title);
    } catch {
      // silencioso: já temos o chatId, a próxima refresh pega o título
    }
  }, []);

  const { messages, typing, mode, sendText, onSuggestion, onResult, selectChat, resetChat } =
    useChatLogic({ onChatCreated: handleChatCreated, toast });

  useEffect(() => {
    api.get("/health")
      .then((r) => setApiStatus(r.data?.status === "ok" ? "online" : "offline"))
      .catch(() => setApiStatus("offline"));
  }, []);

  useEffect(() => {
    refreshChats();
  }, [refreshChats]);

  useEffect(() => {
    const handler = () => toast("Sua sessão expirou. Faça login novamente.", "error");
    window.addEventListener("spotdata:unauthorized", handler);
    return () => window.removeEventListener("spotdata:unauthorized", handler);
  }, [toast]);

  const handleNewChat = () => {
    resetChat();
    setActiveChatId(null);
    setChatTitle(NEW_CHAT_TITLE);
    setSidebarOpen(false);
  };

  const handleSelectChat = async (chat) => {
    setSidebarOpen(false);
    if (chat.id === activeChatId) return;
    setLoadingChat(true);
    setActiveChatId(chat.id);
    setChatTitle(chat.title || NEW_CHAT_TITLE);
    try {
      const detail = await chatsService.get(chat.id);
      selectChat(detail);
    } catch (err) {
      toast(extractErrorMessage(err, "Não foi possível abrir a conversa."), "error");
    } finally {
      setLoadingChat(false);
    }
  };

  const handleFilesAction = (action) => {
    setFilesOpen(false);
    onSuggestion(action);
  };

  const ActiveSection = mode ? SECTIONS[mode] : null;
  const sidebarUser   = {
    name:     user?.name || user?.email || "Usuário",
    initials: userInitials(user?.name || user?.email || ""),
  };

  return (
    <div className="shell">
      <Toast toasts={toasts} remove={remove} />

      <Sidebar
        chats={chats}
        activeChat={activeChatId}
        onSelectChat={handleSelectChat}
        onNewChat={handleNewChat}
        user={sidebarUser}
        onLogout={logout}
        isOpen={sidebarOpen}
        onClose={() => setSidebarOpen(false)}
        filesOpen={filesOpen}
        onToggleFiles={() => setFilesOpen((p) => !p)}
      />

      <div className="main">
        <Topbar
          title={chatTitle}
          apiStatus={apiStatus}
          onToggleSidebar={() => setSidebarOpen((p) => !p)}
        />

        <Messages messages={messages} />

        {(typing || loadingChat) && <TypingIndicator />}

        {ActiveSection && (
          <div style={{ padding: "0 24px 12px" }}>
            <ActiveSection onResult={onResult} toast={toast} />
          </div>
        )}

        <ChatInput
          onSend={(html) => sendText(html)}
          onAttach={() => onSuggestion("upload")}
        />

        {filesOpen && (
          <div className="files-modal-backdrop" onClick={() => setFilesOpen(false)}>
            <div className="files-modal" onClick={(e) => e.stopPropagation()}>
              <div className="files-modal-header">
                <span className="files-modal-title">Arquivos indexados</span>
                <button
                  className="icon-btn"
                  onClick={() => setFilesOpen(false)}
                  aria-label="Fechar"
                >
                  ×
                </button>
              </div>
              <FilesScreen onSuggestion={handleFilesAction} toast={toast} />
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
