import { useEffect, useState } from "react";
import { healthCheck } from "./api.js";
import { INITIAL_CHATS } from "./constants/chat.js";
import { useToast } from "./hooks/useToast.js";
import { useChatLogic } from "./hooks/useChatLogic.js";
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
import "./App.css";

const SECTIONS = {
  search: SearchSection,
  upload: UploadSection,
  text:   TextSection,
  list:   ListSection,
};

export default function App() {
  const { toasts, toast, remove } = useToast();
  const [chats, setChats]             = useState(INITIAL_CHATS);
  const [activeChat, setActiveChat]   = useState(1);
  const [chatTitle, setChatTitle]     = useState("Busca relatório Q1");
  const [apiStatus, setApiStatus]     = useState("checking");
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [filesOpen, setFilesOpen]     = useState(false);

  const { messages, typing, mode, sendText, onSuggestion, onResult } = useChatLogic();

  useEffect(() => {
    healthCheck()
      .then(() => setApiStatus("online"))
      .catch(() => setApiStatus("offline"));
  }, []);

  const handleNewChat = () => {
    const id = Date.now();
    setChats((p) => [{ id, title: "Nova conversa" }, ...p]);
    setActiveChat(id);
    setChatTitle("Nova conversa");
  };

  const handleSelectChat = (chat) => {
    setActiveChat(chat.id);
    setChatTitle(chat.title);
  };

  const handleFilesAction = (action) => {
    setFilesOpen(false);
    onSuggestion(action);
  };

  const ActiveSection = mode ? SECTIONS[mode] : null;

  return (
    <div className="shell">
      <Toast toasts={toasts} remove={remove} />

      <Sidebar
        chats={chats}
        activeChat={activeChat}
        onSelectChat={handleSelectChat}
        onNewChat={handleNewChat}
        user={{ name: "Rafael", initials: "RF" }}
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

        {typing && <TypingIndicator />}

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
