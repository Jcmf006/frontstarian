import { createContext, useCallback, useContext, useEffect, useState } from "react";
import { Outlet, useNavigate } from "react-router-dom";
import { api, chatsService } from "../../services";
import { useToast } from "../../hooks/useToast.js";
import { useAuth } from "../../auth/AuthContext.jsx";
import { extractErrorMessage } from "../../helpers/errors.js";
import { Sidebar } from "./Sidebar.jsx";
import { Toast } from "../toast/Toast.jsx";
import { GlobalLoadingBar } from "../feedback/GlobalLoadingBar.jsx";

const LayoutContext = createContext(null);

export function useLayout() {
  const ctx = useContext(LayoutContext);
  if (!ctx) throw new Error("useLayout deve ser usado dentro de <AppLayout>");
  return ctx;
}

function userInitials(name = "") {
  const parts = name.trim().split(/\s+/).filter(Boolean);
  if (parts.length === 0) return "?";
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return (parts[0][0] + parts[parts.length - 1][0]).toUpperCase();
}

export function AppLayout() {
  const { toasts, toast, remove }       = useToast();
  const { user, logout }                = useAuth();
  const navigate                        = useNavigate();
  const [chats, setChats]               = useState([]);
  const [activeChatId, setActiveChatId] = useState(null);
  const [apiStatus, setApiStatus]       = useState("checking");
  const [sidebarOpen, setSidebarOpen]   = useState(false);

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
    setActiveChatId(null);
    setSidebarOpen(false);
    navigate("/", { state: { reset: Date.now() } });
  };

  const handleSelectChat = (chat) => {
    setSidebarOpen(false);
    setActiveChatId(chat.id);
    navigate(`/?chat=${chat.id}`);
  };

  const sidebarUser = {
    name:     user?.name || user?.email || "Usuário",
    initials: userInitials(user?.name || user?.email || ""),
  };

  const contextValue = {
    toast,
    apiStatus,
    refreshChats,
    activeChatId,
    setActiveChatId,
    sidebarOpen,
    setSidebarOpen,
  };

  return (
    <div className="shell">
      <GlobalLoadingBar />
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
      />

      <div className="main">
        <LayoutContext.Provider value={contextValue}>
          <Outlet />
        </LayoutContext.Provider>
      </div>
    </div>
  );
}
