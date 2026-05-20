import { useEffect, useState } from "react";
import { useLocation, useSearchParams } from "react-router-dom";
import { chatsService } from "./services";
import { useChatLogic } from "./hooks/useChatLogic.js";
import { useLayout } from "./components/layout/AppLayout.jsx";
import { extractErrorMessage } from "./helpers/errors.js";
import { Topbar } from "./components/layout/Topbar.jsx";
import { Messages } from "./components/chat/Messages.jsx";
import { TypingIndicator } from "./components/chat/TypingIndicator.jsx";
import { ChatInput } from "./components/chat/ChatInput.jsx";
import { PageLoader } from "./components/feedback/PageLoader.jsx";

const NEW_CHAT_TITLE = "Nova conversa";

export function ChatApp() {
  const {
    toast,
    apiStatus,
    refreshChats,
    setActiveChatId,
    setSidebarOpen,
  } = useLayout();

  const [params]                      = useSearchParams();
  const location                      = useLocation();
  const chatIdParam                   = params.get("chat");
  const resetKey                      = location.state?.reset;
  const [chatTitle, setChatTitle]     = useState(NEW_CHAT_TITLE);
  const [loadingChat, setLoadingChat] = useState(false);

  const handleChatCreated = async (newChatId) => {
    setActiveChatId(newChatId);
    await refreshChats();
  };

  const { messages, typing, sendText, selectChat, resetChat } =
    useChatLogic({ onChatCreated: handleChatCreated, toast });

  useEffect(() => {
    if (!chatIdParam) {
      resetChat();
      setChatTitle(NEW_CHAT_TITLE);
      setActiveChatId(null);
      return;
    }
    setActiveChatId(chatIdParam);
    setLoadingChat(true);
    chatsService.get(chatIdParam)
      .then((detail) => {
        selectChat(detail);
        setChatTitle(detail?.title || NEW_CHAT_TITLE);
      })
      .catch((err) => toast(extractErrorMessage(err, "Não foi possível abrir a conversa."), "error"))
      .finally(() => setLoadingChat(false));
  }, [chatIdParam]); // eslint-disable-line react-hooks/exhaustive-deps

  useEffect(() => {
    if (resetKey) {
      resetChat();
      setChatTitle(NEW_CHAT_TITLE);
    }
  }, [resetKey]); // eslint-disable-line react-hooks/exhaustive-deps

  return (
    <>
      <Topbar
        title={chatTitle}
        apiStatus={apiStatus}
        onToggleSidebar={() => setSidebarOpen((p) => !p)}
      />

      {loadingChat ? (
        <PageLoader label="Carregando conversa…" />
      ) : (
        <Messages messages={messages} />
      )}

      {typing && !loadingChat && <TypingIndicator />}

      <ChatInput onSend={(html) => sendText(html)} />
    </>
  );
}
