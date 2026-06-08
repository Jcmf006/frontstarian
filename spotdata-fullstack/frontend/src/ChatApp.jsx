import { useEffect, useState } from "react";
import { useLocation, useSearchParams } from "react-router-dom";
import { chatsService, categoriesService } from "./services";
import { useChatLogic } from "./hooks/useChatLogic.js";
import { useLayout } from "./components/layout/AppLayout.jsx";
import { extractErrorMessage } from "./helpers/errors.js";
import { Topbar } from "./components/layout/Topbar.jsx";
import { Messages } from "./components/chat/Messages.jsx";
import { ChatInput } from "./components/chat/ChatInput.jsx";
import { PageLoader } from "./components/feedback/PageLoader.jsx";

const NEW_CHAT_TITLE = "Nova conversa";

export function ChatApp() {
  const {
    toast,
    addChat,
    setActiveChatId,
    setSidebarOpen,
    userInitials,
  } = useLayout();

  const [params]                      = useSearchParams();
  const location                      = useLocation();
  const chatIdParam                   = params.get("chat");
  const resetKey                      = location.state?.reset;
  const [chatTitle, setChatTitle]     = useState(NEW_CHAT_TITLE);
  const [loadingChat, setLoadingChat] = useState(false);
  const [categories, setCategories]   = useState([]);
  const [categoryId, setCategoryId]   = useState(null);

  useEffect(() => {
    categoriesService.list()
      .then((list) => setCategories(Array.isArray(list) ? list : []))
      .catch(() => setCategories([]));
  }, []);

  const handleChatCreated = (info) => {
    setActiveChatId(info.id);
    const fallbackTitle = info.question ? info.question.slice(0, 60) : NEW_CHAT_TITLE;
    addChat({
      id:        info.id,
      title:     info.title || fallbackTitle,
      folder_id: info.folder_id ?? null,
    });
    setChatTitle(info.title || fallbackTitle);
  };

  const { messages, busy, sendText, selectChat, resetChat } =
    useChatLogic({ onChatCreated: handleChatCreated, toast });

  useEffect(() => {
    if (!chatIdParam) {
      resetChat();
      setChatTitle(NEW_CHAT_TITLE);
      setActiveChatId(null);
      setCategoryId(null);
      return;
    }
    setActiveChatId(chatIdParam);
    setLoadingChat(true);
    chatsService.get(chatIdParam)
      .then((detail) => {
        selectChat(detail);
        setChatTitle(detail?.title || NEW_CHAT_TITLE);
        setCategoryId(detail?.category_id ?? null);
      })
      .catch((err) => toast(extractErrorMessage(err, "Não foi possível abrir a conversa."), "error"))
      .finally(() => setLoadingChat(false));
  }, [chatIdParam]);

  useEffect(() => {
    if (resetKey) {
      resetChat();
      setChatTitle(NEW_CHAT_TITLE);
      setCategoryId(null);
    }
  }, [resetKey]);

  return (
    <>
      <Topbar
        title={chatTitle}
        onToggleSidebar={() => setSidebarOpen((p) => !p)}
      />

      {loadingChat ? (
        <PageLoader label="Carregando conversa…" />
      ) : (
        <Messages messages={messages} userInitials={userInitials} />
      )}

      <ChatInput
        onSend={(html) => sendText(html, categoryId)}
        disabled={busy}
        categories={categories}
        categoryId={categoryId}
        onCategoryChange={setCategoryId}
        categoryLocked={!!chatIdParam || messages.length > 0}
      />
    </>
  );
}
