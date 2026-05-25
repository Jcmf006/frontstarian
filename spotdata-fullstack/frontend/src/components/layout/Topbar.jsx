export function Topbar({ title, onToggleSidebar }) {
  return (
    <div className="topbar">
      <div className="topbar-left">
        <button className="hamburger-btn" onClick={onToggleSidebar} aria-label="Menu">☰</button>
        <span className="topbar-title">{title}</span>
      </div>
    </div>
  );
}
