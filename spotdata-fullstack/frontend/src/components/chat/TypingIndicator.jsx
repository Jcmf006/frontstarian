export function TypingIndicator() {
  return (
    <div className="msg ai" style={{ padding: "0 24px" }}>
      <div className="msg-avatar ai">SD</div>
      <div className="bubble">
        <div className="typing">
          <span /><span /><span />
        </div>
      </div>
    </div>
  );
}
