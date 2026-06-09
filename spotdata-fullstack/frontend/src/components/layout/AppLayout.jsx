import { createContext, useCallback, useContext, useEffect, useState } from "react";
import { Outlet, useNavigate } from "react-router-dom";
import { chatsService, foldersService } from "../../services";
import { useToast } from "../../hooks/useToast.js";
import { useAuth } from "../../auth/AuthContext.jsx";
import { extractErrorMessage } from "../../helpers/errors.js";
import { isAdmin, roleLabel } from "../../helpers/roles.js";
import { Sidebar } from "./Sidebar.jsx";
import { Toast } from "../toast/Toast.jsx";
import { GlobalLoadingBar } from "../feedback/GlobalLoadingBar.jsx";
import { useConfirm } from "../feedback/ConfirmDialog.jsx";
import { useHighlightColor } from "../../hooks/useHighlightColor.js";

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
  const { toasts, toast, remove }                     = useToast();
  const { user, logout }                              = useAuth();
  const navigate                                      = useNavigate();
  const confirm                                       = useConfirm();
  const { colorId: highlightColor, setColor, palette } = useHighlightColor();
  const [chats, setChats]               = useState([]);
  const [folders, setFolders]           = useState([]);
  const [activeChatId, setActiveChatId] = useState(null);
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

  const addChat = useCallback((chat) => {
    if (!chat?.id) return;
    setChats((prev) => (prev.some((c) => c.id === chat.id) ? prev : [chat, ...prev]));
  }, []);

  const refreshFolders = useCallback(async () => {
    try {
      const list = await foldersService.list();
      setFolders(Array.isArray(list) ? list : []);
    } catch (err) {
      const status = err?.response?.status;
      if (status && status !== 401) {
        toast(extractErrorMessage(err, "Não foi possível carregar as pastas."), "error");
      }
    }
  }, [toast]);

  useEffect(() => {
    refreshChats();
    refreshFolders();
  }, [refreshChats, refreshFolders]);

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

  const handleCreateFolder = async (name, parentId = null) => {
    try {
      await foldersService.create({ name, parent_id: parentId ?? null });
      toast(`Pasta "${name}" criada.`, "success");
      await refreshFolders();
    } catch (err) {
      toast(extractErrorMessage(err, "Não foi possível criar a pasta."), "error");
      throw err;
    }
  };

  const handleMoveChat = async (chatId, folderId) => {
    try {
      await chatsService.update(chatId, { folder_id: folderId });
      const folderName = folderId
        ? folders.find((f) => f.id === folderId)?.name || "pasta"
        : null;
      toast(folderId ? `Conversa movida para "${folderName}".` : "Conversa removida da pasta.", "success");
      await refreshChats();
    } catch (err) {
      toast(extractErrorMessage(err, "Não foi possível mover a conversa."), "error");
    }
  };

  const handleRenameFolder = async (folderId, name) => {
    try {
      await foldersService.update(folderId, { name });
      toast(`Pasta renomeada para "${name}".`, "success");
      await refreshFolders();
    } catch (err) {
      toast(extractErrorMessage(err, "Não foi possível renomear a pasta."), "error");
      throw err;
    }
  };

  const handleDeleteFolder = async (folder) => {
    const ok = await confirm({
      title:        "Excluir pasta",
      message:      `Tem certeza que deseja excluir a pasta "${folder.name}"? As conversas e subpastas dentro dela podem ser afetadas.`,
      confirmLabel: "Excluir",
      cancelLabel:  "Cancelar",
      variant:      "danger",
    });
    if (!ok) return;
    try {
      await foldersService.remove(folder.id);
      toast(`Pasta "${folder.name}" excluída.`, "success");
      await Promise.all([refreshFolders(), refreshChats()]);
    } catch (err) {
      toast(extractErrorMessage(err, "Não foi possível excluir a pasta."), "error");
    }
  };

  const handleRenameChat = async (chatId, title) => {
    try {
      await chatsService.update(chatId, { title });
      toast(`Conversa renomeada para "${title}".`, "success");
      await refreshChats();
    } catch (err) {
      toast(extractErrorMessage(err, "Não foi possível renomear a conversa."), "error");
      throw err;
    }
  };

  const handleDeleteChat = async (chat) => {
    const ok = await confirm({
      title:        "Excluir conversa",
      message:      `Tem certeza que deseja excluir a conversa "${chat.title}"? Esta ação não pode ser desfeita.`,
      confirmLabel: "Excluir",
      cancelLabel:  "Cancelar",
      variant:      "danger",
    });
    if (!ok) return;
    try {
      await chatsService.remove(chat.id);
      toast("Conversa excluída.", "success");
      if (activeChatId === chat.id) {
        setActiveChatId(null);
        navigate("/", { state: { reset: Date.now() } });
      }
      await refreshChats();
    } catch (err) {
      toast(extractErrorMessage(err, "Não foi possível excluir a conversa."), "error");
    }
  };

  const sidebarUser = {
    name:     user?.name || user?.email || "Usuário",
    email:    user?.email || "",
    initials: userInitials(user?.name || user?.email || ""),
    role:     roleLabel(user?.role),
  };

  const contextValue = {
    toast,
    refreshChats,
    addChat,
    activeChatId,
    setActiveChatId,
    sidebarOpen,
    setSidebarOpen,
    userInitials: sidebarUser.initials,
  };

  return (
    <div className="shell">
      <GlobalLoadingBar />
      <Toast toasts={toasts} remove={remove} />

      <Sidebar
        chats={chats}
        folders={folders}
        activeChat={activeChatId}
        onSelectChat={handleSelectChat}
        onNewChat={handleNewChat}
        onCreateFolder={handleCreateFolder}
        onMoveChat={handleMoveChat}
        onRenameFolder={handleRenameFolder}
        onDeleteFolder={handleDeleteFolder}
        onRenameChat={handleRenameChat}
        onDeleteChat={handleDeleteChat}
        user={sidebarUser}
        isAdmin={isAdmin(user?.role)}
        onLogout={logout}
        highlightColor={highlightColor}
        highlightPalette={palette}
        onHighlightColorChange={setColor}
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
