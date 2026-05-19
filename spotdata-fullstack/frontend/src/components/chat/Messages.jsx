import { useEffect, useRef } from "react";
import { MessageBubble } from "./MessageBubble.jsx";
import { MessageCitations } from "./MessageCitations.jsx";

export function Messages({ messages }) {
  const bottomRef = useRef(null);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages]);

  if (messages.length === 0) {
    return (
      <div className="messages messages-empty">
        <div className="chat-welcome">
          <h2 className="chat-welcome-title">Olá, eu sou o SpotData</h2>
          <p className="chat-welcome-subtitle">Como posso ajudar você hoje?</p>
        </div>
      </div>
    );
  }

  return (
    <div className="messages">
      {messages.map((msg) => (
        <div key={msg.id} className={`msg ${msg.role}`}>
          <div className={`msg-avatar ${msg.role === "user" ? "uav" : "ai"}`}>
            {msg.role === "user" ? "RF" : "SD"}
          </div>
          <div className="msg-body">
            <MessageBubble content={msg.content} />
            {msg.role === "ai" && <MessageCitations citations={msg.citations} />}
          </div>
        </div>
      ))}
      <div ref={bottomRef} />
    </div>
  );
}
