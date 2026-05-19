export function Sidebar({
  chats,
  activeChat,
  onSelectChat,
  onNewChat,
  user,
  onLogout,
  isOpen,
  onClose,
  filesOpen,
  onToggleFiles,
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
          <button
            className={`files-sidebar-btn ${filesOpen ? "files-sidebar-btn--active" : ""}`}
            onClick={onToggleFiles}
            aria-label="Arquivos indexados"
          >
            <span>☁</span>
            <span>Arquivos indexados</span>
          </button>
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
