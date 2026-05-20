import { NavLink } from "react-router-dom";

export function Sidebar({
  chats,
  activeChat,
  onSelectChat,
  onNewChat,
  user,
  onLogout,
  isOpen,
  onClose,
}) {
  return (
    <>
      {isOpen && <div className="sidebar-overlay" onClick={onClose} />}
      <div className={`sidebar ${isOpen ? "sidebar--open" : ""}`}>
        <div className="sidebar-header">
          <div className="brand">
            <div className="brand-dot" />
            <span className="brand-name">SpotData</span>
            <span className="brand-ver">v0.1</span>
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

        <div className="sidebar-section">Conversas</div>

        <div className="chat-list">
          {chats.length === 0 ? (
            <div className="chat-list-empty">Nenhuma conversa ainda</div>
          ) : (
            chats.map((chat) => (
              <div
                key={chat.id}
                className={`chat-item ${activeChat === chat.id ? "active" : ""}`}
                onClick={() => { onSelectChat(chat); onClose(); }}
              >
                {chat.title}
              </div>
            ))
          )}
        </div>

        <div className="sidebar-footer">
          <div className="user-row">
            <div className="avatar">{user.initials}</div>
            <span className="user-name">{user.name}</span>
            {onLogout && (
              <button
                type="button"
                className="logout-btn"
                onClick={onLogout}
                aria-label="Sair"
                title="Sair"
              >
                ⎋
              </button>
            )}
          </div>
        </div>
      </div>
    </>
  );
}
