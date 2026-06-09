import { useEffect, useMemo, useRef, useState } from "react";
import { NavLink, useNavigate } from "react-router-dom";

const ROOT_KEY = "__root__";

function ChevronIcon({ size = 14, className = "btn-icon" }) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      className={className}
    >
      <polyline points="6 9 12 15 18 9" />
    </svg>
  );
}

function FolderIcon({ open = false, className = "folder-icon" }) {
  return (
    <svg
      className={className}
      viewBox="0 0 16 16"
      width="14"
      height="14"
      fill="currentColor"
      aria-hidden="true"
    >
      {open ? (
        <path d="M1.75 3a.75.75 0 0 0-.75.75v8.5c0 .414.336.75.75.75H13.5l1.5-6H3.5l-1 4.5V4.5h2.94l1.5 1.5h6.31a.75.75 0 0 0 .75-.75v-.5a.75.75 0 0 0-.75-.75H7.06L5.56 3H1.75Z" />
      ) : (
        <path d="M1.75 2.5h4l1.5 1.5h7a.75.75 0 0 1 .75.75v8a.75.75 0 0 1-.75.75H1.75a.75.75 0 0 1-.75-.75v-9.5a.75.75 0 0 1 .75-.75Z" />
      )}
    </svg>
  );
}

function ChatIcon({ className = "chat-icon" }) {
  return (
    <svg
      className={className}
      viewBox="0 0 16 16"
      width="13"
      height="13"
      fill="currentColor"
      aria-hidden="true"
    >
      <path d="M3 2.5h10A1.5 1.5 0 0 1 14.5 4v6.5A1.5 1.5 0 0 1 13 12H7.4l-3 2.4V12H3a1.5 1.5 0 0 1-1.5-1.5V4A1.5 1.5 0 0 1 3 2.5Z" />
    </svg>
  );
}

function PlusIcon({ size = 12, className = "btn-icon" }) {
  return (
    <svg
      className={className}
      viewBox="0 0 12 12"
      width={size}
      height={size}
      fill="none"
      stroke="currentColor"
      strokeWidth="1.6"
      strokeLinecap="round"
      aria-hidden="true"
    >
      <path d="M6 2v8M2 6h8" />
    </svg>
  );
}

function LogoutIcon({ size = 14, className = "btn-icon" }) {
  return (
    <svg
      className={className}
      viewBox="0 0 16 16"
      width={size}
      height={size}
      fill="none"
      stroke="currentColor"
      strokeWidth="1.4"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <path d="M9 3H4a1 1 0 0 0-1 1v8a1 1 0 0 0 1 1h5" />
      <path d="M11 5.5 13.5 8 11 10.5" />
      <path d="M13.5 8H7" />
    </svg>
  );
}

function HighlightIcon({ size = 14, className = "btn-icon" }) {
  return (
    <svg
      className={className}
      viewBox="0 0 16 16"
      width={size}
      height={size}
      fill="currentColor"
      aria-hidden="true"
    >
      <path d="M3.5 9 8 2l4.5 7H10l-.6-1H6.6L6 9H3.5Zm3.5-2.4h2L8 4.6 7 6.6Z" />
      <rect x="3" y="11" width="10" height="2.3" rx="0.6" />
    </svg>
  );
}

function buildTree(folders, chats) {
  const foldersByParent = {};
  for (const f of folders) {
    const key = f.parent_id ?? ROOT_KEY;
    (foldersByParent[key] = foldersByParent[key] || []).push(f);
  }
  const chatsByFolder = {};
  for (const c of chats) {
    const key = c.folder_id ?? ROOT_KEY;
    (chatsByFolder[key] = chatsByFolder[key] || []).push(c);
  }
  return { foldersByParent, chatsByFolder };
}

function flattenFolders(foldersByParent, parentKey = ROOT_KEY, depth = 0) {
  const result = [];
  const children = foldersByParent[parentKey] || [];
  for (const f of children) {
    result.push({ ...f, depth });
    result.push(...flattenFolders(foldersByParent, f.id, depth + 1));
  }
  return result;
}

function ChatItem({ chat, active, flatFolders, depth, onSelect, onMoveChat, onRenameChat, onDeleteChat }) {
  const [menuOpen, setMenuOpen] = useState(false);
  const [renaming, setRenaming] = useState(false);
  const [nameDraft, setNameDraft] = useState(chat.title || "");
  const [submitting, setSubmitting] = useState(false);
  const wrapRef                 = useRef(null);

  useEffect(() => {
    if (!menuOpen) return;
    const onDoc = (e) => {
      if (!wrapRef.current?.contains(e.target)) setMenuOpen(false);
    };
    const onKey = (e) => { if (e.key === "Escape") setMenuOpen(false); };
    document.addEventListener("mousedown", onDoc);
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("mousedown", onDoc);
      document.removeEventListener("keydown", onKey);
    };
  }, [menuOpen]);

  function handleMove(folderId, e) {
    e.stopPropagation();
    setMenuOpen(false);
    if (folderId === (chat.folder_id ?? null)) return;
    onMoveChat?.(chat.id, folderId);
  }

  function handleDelete(e) {
    e.stopPropagation();
    setMenuOpen(false);
    onDeleteChat?.(chat);
  }

  function startRename(e) {
    e.stopPropagation();
    setMenuOpen(false);
    setNameDraft(chat.title || "");
    setRenaming(true);
  }

  async function submitRename(e) {
    e.preventDefault();
    const next = nameDraft.trim();
    if (!next || next === chat.title || submitting) {
      setRenaming(false);
      return;
    }
    setSubmitting(true);
    try {
      await onRenameChat?.(chat.id, next);
      setRenaming(false);
    } catch {
    } finally {
      setSubmitting(false);
    }
  }

  const currentFolderId = chat.folder_id ?? null;

  if (renaming) {
    return (
      <form
        className="chat-item-wrap chat-item-wrap--renaming"
        style={depth ? { paddingLeft: depth * 14 } : undefined}
        onSubmit={submitRename}
      >
        <input
          autoFocus
          type="text"
          className="chat-rename-input"
          value={nameDraft}
          onChange={(e) => setNameDraft(e.target.value)}
          onBlur={submitRename}
          onKeyDown={(e) => { if (e.key === "Escape") setRenaming(false); }}
          disabled={submitting}
          maxLength={120}
        />
      </form>
    );
  }

  return (
    <div
      className={`chat-item-wrap ${menuOpen ? "chat-item-wrap--menu-open" : ""}`}
      ref={wrapRef}
      style={depth ? { paddingLeft: depth * 14 } : undefined}
    >
      <button
        type="button"
        className={`chat-item ${active ? "active" : ""}`}
        onClick={() => onSelect(chat)}
      >
        <ChatIcon />
        <span className="chat-item-text">{chat.title}</span>
      </button>
      {(onMoveChat || onDeleteChat) && (
        <button
          type="button"
          className="chat-item-action"
          onClick={(e) => { e.stopPropagation(); setMenuOpen((p) => !p); }}
          aria-label="Ações da conversa"
          title="Ações"
        >
          ⋯
        </button>
      )}
      {menuOpen && (
        <div className="chat-item-menu" role="menu">
          {onMoveChat && (
            <>
              <div className="chat-item-menu-title">Mover para</div>
              <button
                type="button"
                className={`chat-item-menu-row ${currentFolderId === null ? "chat-item-menu-row--current" : ""}`}
                onClick={(e) => handleMove(null, e)}
              >
                <span className="chat-item-menu-none">∅</span>
                <span>Sem pasta</span>
                {currentFolderId === null && <span className="chat-item-menu-check">✓</span>}
              </button>
              {flatFolders.length === 0 ? (
                <div className="chat-item-menu-empty">
                  Crie uma pasta para organizar conversas.
                </div>
              ) : (
                flatFolders.map((f) => (
                  <button
                    key={f.id}
                    type="button"
                    className={`chat-item-menu-row ${currentFolderId === f.id ? "chat-item-menu-row--current" : ""}`}
                    style={{ paddingLeft: 8 + f.depth * 14 }}
                    onClick={(e) => handleMove(f.id, e)}
                  >
                    <FolderIcon className="folder-icon folder-icon--menu" />
                    <span>{f.name}</span>
                    {currentFolderId === f.id && <span className="chat-item-menu-check">✓</span>}
                  </button>
                ))
              )}
            </>
          )}
          {(onRenameChat || onDeleteChat) && (
            <>
              {onMoveChat && <div className="chat-item-menu-sep" />}
              {onRenameChat && (
                <button
                  type="button"
                  className="chat-item-menu-row"
                  onClick={startRename}
                >
                  <span className="chat-item-menu-icon">✎</span>
                  <span>Renomear</span>
                </button>
              )}
              {onDeleteChat && (
                <button
                  type="button"
                  className="chat-item-menu-row chat-item-menu-row--danger"
                  onClick={handleDelete}
                >
                  <span className="chat-item-menu-icon">🗑</span>
                  <span>Excluir conversa</span>
                </button>
              )}
            </>
          )}
        </div>
      )}
    </div>
  );
}

function FolderNode({
  folder,
  depth,
  foldersByParent,
  chatsByFolder,
  flatFolders,
  activeChat,
  onSelectChat,
  onCloseSidebar,
  onCreateFolder,
  onMoveChat,
  onRenameFolder,
  onDeleteFolder,
  onRenameChat,
  onDeleteChat,
}) {
  const [open, setOpen]         = useState(true);
  const [creating, setCreating] = useState(false);
  const [name, setName]         = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [renaming, setRenaming] = useState(false);
  const [nameDraft, setNameDraft] = useState(folder.name || "");
  const [menuOpen, setMenuOpen] = useState(false);
  const menuRef                 = useRef(null);

  useEffect(() => {
    if (!menuOpen) return;
    const onDoc = (e) => {
      if (!menuRef.current?.contains(e.target)) setMenuOpen(false);
    };
    const onKey = (e) => { if (e.key === "Escape") setMenuOpen(false); };
    document.addEventListener("mousedown", onDoc);
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("mousedown", onDoc);
      document.removeEventListener("keydown", onKey);
    };
  }, [menuOpen]);

  const childFolders = foldersByParent[folder.id] || [];
  const childChats   = chatsByFolder[folder.id]   || [];
  const total        = childFolders.length + childChats.length;

  async function submitRenameFolder(e) {
    e.preventDefault();
    const next = nameDraft.trim();
    if (!next || next === folder.name || submitting) {
      setRenaming(false);
      return;
    }
    setSubmitting(true);
    try {
      await onRenameFolder?.(folder.id, next);
      setRenaming(false);
    } catch {
    } finally {
      setSubmitting(false);
    }
  }

  function startRenameFolder() {
    setMenuOpen(false);
    setNameDraft(folder.name || "");
    setRenaming(true);
  }

  function startDeleteFolder() {
    setMenuOpen(false);
    onDeleteFolder?.(folder);
  }

  async function handleSubmit(e) {
    e.preventDefault();
    const trimmed = name.trim();
    if (!trimmed || submitting) return;
    setSubmitting(true);
    try {
      await onCreateFolder?.(trimmed, folder.id);
      setName("");
      setCreating(false);
      setOpen(true);
    } finally {
      setSubmitting(false);
    }
  }

  function cancelCreate() {
    setCreating(false);
    setName("");
  }

  return (
    <div className="tree-folder">
      <div
        className="tree-row"
        style={depth ? { paddingLeft: depth * 14 } : undefined}
      >
        <button
          type="button"
          className="tree-chevron"
          onClick={() => setOpen((o) => !o)}
          aria-label={open ? "Recolher" : "Expandir"}
        >
          {total === 0 ? "·" : open ? "▾" : "▸"}
        </button>
        <FolderIcon open={open} />
        {renaming ? (
          <form className="tree-folder-rename" onSubmit={submitRenameFolder}>
            <input
              autoFocus
              type="text"
              className="folder-rename-input"
              value={nameDraft}
              onChange={(e) => setNameDraft(e.target.value)}
              onBlur={submitRenameFolder}
              onKeyDown={(e) => { if (e.key === "Escape") setRenaming(false); }}
              disabled={submitting}
              maxLength={60}
            />
          </form>
        ) : (
          <>
            <span className="tree-folder-name" title={folder.name}>{folder.name}</span>
            <span className="tree-folder-count">{total}</span>
            {onCreateFolder && (
              <button
                type="button"
                className="tree-folder-action"
                onClick={(e) => { e.stopPropagation(); setCreating(true); setOpen(true); }}
                aria-label="Nova subpasta"
                title="Nova subpasta"
              >
                <PlusIcon />
              </button>
            )}
            {(onRenameFolder || onDeleteFolder) && (
              <div className="tree-folder-menu-wrap" ref={menuRef}>
                <button
                  type="button"
                  className="tree-folder-action"
                  onClick={(e) => { e.stopPropagation(); setMenuOpen((p) => !p); }}
                  aria-label="Ações da pasta"
                  title="Ações"
                >
                  ⋯
                </button>
                {menuOpen && (
                  <div className="chat-item-menu chat-item-menu--folder" role="menu">
                    {onRenameFolder && (
                      <button
                        type="button"
                        className="chat-item-menu-row"
                        onClick={(e) => { e.stopPropagation(); startRenameFolder(); }}
                      >
                        <span className="chat-item-menu-icon">✎</span>
                        <span>Renomear pasta</span>
                      </button>
                    )}
                    {onDeleteFolder && (
                      <button
                        type="button"
                        className="chat-item-menu-row chat-item-menu-row--danger"
                        onClick={(e) => { e.stopPropagation(); startDeleteFolder(); }}
                      >
                        <span className="chat-item-menu-icon">🗑</span>
                        <span>Excluir pasta</span>
                      </button>
                    )}
                  </div>
                )}
              </div>
            )}
          </>
        )}
      </div>

      {creating && (
        <form
          className="folder-create folder-create--inline"
          style={{ paddingLeft: (depth + 1) * 14 + 6 }}
          onSubmit={handleSubmit}
        >
          <input
            autoFocus
            type="text"
            className="folder-create-input"
            placeholder="Nome da subpasta"
            value={name}
            onChange={(e) => setName(e.target.value)}
            onKeyDown={(e) => { if (e.key === "Escape") cancelCreate(); }}
            disabled={submitting}
            maxLength={60}
          />
          <div className="folder-create-actions">
            <button
              type="button"
              className="folder-create-btn folder-create-btn--ghost"
              onClick={cancelCreate}
              disabled={submitting}
            >
              Cancelar
            </button>
            <button
              type="submit"
              className="folder-create-btn folder-create-btn--primary"
              disabled={!name.trim() || submitting}
            >
              {submitting ? <span className="spinner" /> : "Criar"}
            </button>
          </div>
        </form>
      )}

      {open && (
        <>
          {childFolders.map((f) => (
            <FolderNode
              key={f.id}
              folder={f}
              depth={depth + 1}
              foldersByParent={foldersByParent}
              chatsByFolder={chatsByFolder}
              flatFolders={flatFolders}
              activeChat={activeChat}
              onSelectChat={onSelectChat}
              onCloseSidebar={onCloseSidebar}
              onCreateFolder={onCreateFolder}
              onMoveChat={onMoveChat}
              onRenameFolder={onRenameFolder}
              onDeleteFolder={onDeleteFolder}
              onRenameChat={onRenameChat}
              onDeleteChat={onDeleteChat}
            />
          ))}
          {childChats.map((chat) => (
            <ChatItem
              key={chat.id}
              chat={chat}
              active={activeChat === chat.id}
              flatFolders={flatFolders}
              depth={depth + 1}
              onSelect={(c) => { onSelectChat(c); onCloseSidebar?.(); }}
              onMoveChat={onMoveChat}
              onRenameChat={onRenameChat}
              onDeleteChat={onDeleteChat}
            />
          ))}
        </>
      )}
    </div>
  );
}

function HighlightColorPicker({ palette, value, onChange }) {
  const [open, setOpen] = useState(false);
  const wrapRef         = useRef(null);
  const current         = palette.find((c) => c.id === value) || palette[0];

  useEffect(() => {
    if (!open) return;
    const onDoc = (e) => {
      if (!wrapRef.current?.contains(e.target)) setOpen(false);
    };
    const onKey = (e) => { if (e.key === "Escape") setOpen(false); };
    document.addEventListener("mousedown", onDoc);
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("mousedown", onDoc);
      document.removeEventListener("keydown", onKey);
    };
  }, [open]);

  return (
    <div className="highlight-picker" ref={wrapRef}>
      <button
        type="button"
        className="highlight-picker-btn"
        onClick={() => setOpen((p) => !p)}
        aria-label="Cor da marcação"
        title={`Cor da marcação: ${current.label}`}
        style={{ color: current.fg }}
      >
        <span
          className="highlight-picker-swatch"
          style={{ background: current.bg, color: current.fg }}
        >
          <HighlightIcon size={12} />
        </span>
      </button>
      {open && (
        <div className="highlight-picker-menu" role="menu">
          <div className="highlight-picker-title">Cor da marcação</div>
          <div className="highlight-picker-grid">
            {palette.map((c) => (
              <button
                key={c.id}
                type="button"
                className={`highlight-swatch ${c.id === value ? "highlight-swatch--active" : ""}`}
                style={{ background: c.bg, color: c.fg }}
                onClick={() => { onChange?.(c.id); setOpen(false); }}
                title={c.label}
                aria-label={c.label}
              >
                <HighlightIcon size={14} />
              </button>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}

export function Sidebar({
  chats,
  folders = [],
  activeChat,
  onSelectChat,
  onNewChat,
  onCreateFolder,
  onMoveChat,
  onRenameFolder,
  onDeleteFolder,
  onRenameChat,
  onDeleteChat,
  user,
  isAdmin = false,
  onLogout,
  highlightColor,
  highlightPalette,
  onHighlightColorChange,
  isOpen,
  onClose,
}) {
  const [creatingRoot, setCreatingRoot] = useState(false);
  const [rootName, setRootName]         = useState("");
  const [submitting, setSubmitting]     = useState(false);
  const [userMenuOpen, setUserMenuOpen] = useState(false);
  const userMenuRef                     = useRef(null);
  const navigate                        = useNavigate();

  useEffect(() => {
    if (!userMenuOpen) return;
    const onDoc = (e) => {
      if (userMenuRef.current && !userMenuRef.current.contains(e.target)) {
        setUserMenuOpen(false);
      }
    };
    const onKey = (e) => { if (e.key === "Escape") setUserMenuOpen(false); };
    document.addEventListener("mousedown", onDoc);
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("mousedown", onDoc);
      document.removeEventListener("keydown", onKey);
    };
  }, [userMenuOpen]);

  function goAdmin(path) {
    setUserMenuOpen(false);
    onClose?.();
    navigate(path);
  }

  const { foldersByParent, chatsByFolder } = useMemo(
    () => buildTree(folders, chats),
    [folders, chats],
  );

  const flatFolders = useMemo(
    () => flattenFolders(foldersByParent),
    [foldersByParent],
  );

  const rootFolders = foldersByParent[ROOT_KEY] || [];
  const rootChats   = chatsByFolder[ROOT_KEY]   || [];

  async function handleCreateRoot(e) {
    e.preventDefault();
    const name = rootName.trim();
    if (!name || submitting) return;
    setSubmitting(true);
    try {
      await onCreateFolder?.(name, null);
      setRootName("");
      setCreatingRoot(false);
    } finally {
      setSubmitting(false);
    }
  }

  function cancelRoot() {
    setCreatingRoot(false);
    setRootName("");
  }

  const isEmpty = rootFolders.length === 0 && rootChats.length === 0;

  return (
    <>
      {isOpen && <div className="sidebar-overlay" onClick={onClose} />}
      <div className={`sidebar ${isOpen ? "sidebar--open" : ""}`}>
        <div className="sidebar-header">
          <div className="brand">
            <div className="brand-dot" />
            <span className="brand-name">SpotData</span>
          </div>
          <button className="new-chat-btn" onClick={onNewChat}>
            Nova conversa
          </button>
          <NavLink
            to="/files"
            className={({ isActive }) =>
              `files-sidebar-btn ${isActive ? "files-sidebar-btn--active" : ""}`
            }
            onClick={onClose}
          >
            <span>☁</span>
            <span>Arquivos indexados</span>
          </NavLink>
        </div>

        <div className="sidebar-section sidebar-section--row">
          <span>Workspace</span>
          {onCreateFolder && !creatingRoot && (
            <button
              type="button"
              className="sidebar-section-action"
              onClick={() => setCreatingRoot(true)}
              aria-label="Nova pasta"
              title="Nova pasta"
            >
              <PlusIcon />
            </button>
          )}
        </div>

        {creatingRoot && (
          <form className="folder-create" onSubmit={handleCreateRoot}>
            <input
              autoFocus
              type="text"
              className="folder-create-input"
              placeholder="Nome da pasta"
              value={rootName}
              onChange={(e) => setRootName(e.target.value)}
              onKeyDown={(e) => { if (e.key === "Escape") cancelRoot(); }}
              disabled={submitting}
              maxLength={60}
            />
            <div className="folder-create-actions">
              <button
                type="button"
                className="folder-create-btn folder-create-btn--ghost"
                onClick={cancelRoot}
                disabled={submitting}
              >
                Cancelar
              </button>
              <button
                type="submit"
                className="folder-create-btn folder-create-btn--primary"
                disabled={!rootName.trim() || submitting}
              >
                {submitting ? <span className="spinner" /> : "Criar"}
              </button>
            </div>
          </form>
        )}

        <div className="chat-list">
          {isEmpty ? (
            <div className="chat-list-empty">Nenhuma conversa ainda</div>
          ) : (
            <>
              {rootFolders.map((folder) => (
                <FolderNode
                  key={folder.id}
                  folder={folder}
                  depth={0}
                  foldersByParent={foldersByParent}
                  chatsByFolder={chatsByFolder}
                  flatFolders={flatFolders}
                  activeChat={activeChat}
                  onSelectChat={onSelectChat}
                  onCloseSidebar={onClose}
                  onCreateFolder={onCreateFolder}
                  onMoveChat={onMoveChat}
                  onRenameFolder={onRenameFolder}
                  onDeleteFolder={onDeleteFolder}
                  onRenameChat={onRenameChat}
                  onDeleteChat={onDeleteChat}
                />
              ))}
              {rootChats.map((chat) => (
                <ChatItem
                  key={chat.id}
                  chat={chat}
                  active={activeChat === chat.id}
                  flatFolders={flatFolders}
                  depth={0}
                  onSelect={(c) => { onSelectChat(c); onClose(); }}
                  onMoveChat={onMoveChat}
                  onRenameChat={onRenameChat}
                  onDeleteChat={onDeleteChat}
                />
              ))}
            </>
          )}
        </div>

        <div className="sidebar-footer">
          <div className="user-row">
            <div className="user-menu" ref={userMenuRef}>
              <button
                type="button"
                className={`user-identity user-identity--btn ${userMenuOpen ? "user-identity--open" : ""}`}
                onClick={() => setUserMenuOpen((p) => !p)}
                aria-haspopup="menu"
                aria-expanded={userMenuOpen}
                title="Conta"
              >
                <div className="avatar">{user.initials}</div>
                <div className="user-meta">
                  <span className="user-name">{user.name}</span>
                  {user.role && <span className="user-role">{user.role}</span>}
                </div>
                <span
                  className={`user-identity-caret ${userMenuOpen ? "user-identity-caret--open" : ""}`}
                  aria-hidden="true"
                >
                  <ChevronIcon size={15} />
                </span>
              </button>

              {userMenuOpen && (
                <div className="user-menu-pop" role="menu">
                  <div className="user-menu-head">
                    <div className="avatar avatar--lg">{user.initials}</div>
                    <div className="user-menu-head-meta">
                      <span className="user-menu-head-name">{user.name}</span>
                      {(user.email || user.role) && (
                        <span className="user-menu-head-sub">
                          {user.email || user.role}
                        </span>
                      )}
                    </div>
                  </div>

                  {isAdmin && (
                    <>
                      <div className="user-menu-sep" />
                      <div className="user-menu-label">Administração</div>
                      <button
                        type="button"
                        className="user-menu-item"
                        role="menuitem"
                        onClick={() => goAdmin("/admin/users")}
                      >
                        <span className="user-menu-item-icon" aria-hidden="true">👥</span>
                        <span>Gestão de usuários</span>
                      </button>
                      <button
                        type="button"
                        className="user-menu-item"
                        role="menuitem"
                        onClick={() => goAdmin("/admin/categories")}
                      >
                        <span className="user-menu-item-icon" aria-hidden="true">🏷️</span>
                        <span>Gestão de categorias</span>
                      </button>
                    </>
                  )}

                  {onLogout && (
                    <>
                      <div className="user-menu-sep" />
                      <button
                        type="button"
                        className="user-menu-item user-menu-item--danger"
                        role="menuitem"
                        onClick={() => { setUserMenuOpen(false); onLogout(); }}
                      >
                        <span className="user-menu-item-icon" aria-hidden="true">
                          <LogoutIcon size={15} />
                        </span>
                        <span>Sair</span>
                      </button>
                    </>
                  )}
                </div>
              )}
            </div>

            {highlightPalette && (
              <HighlightColorPicker
                palette={highlightPalette}
                value={highlightColor}
                onChange={onHighlightColorChange}
              />
            )}
          </div>
        </div>
      </div>
    </>
  );
}
