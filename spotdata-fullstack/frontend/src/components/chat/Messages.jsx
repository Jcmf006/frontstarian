import { useEffect, useRef } from "react";
import { MessageBubble } from "./MessageBubble.jsx";

export function Messages({ messages }) {
  const bottomRef = useRef(null);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages]);

  return (
    <div className="messages">
      {messages.map((msg) => (
        <div key={msg.id} className={`msg ${msg.role}`}>
          <div className={`msg-avatar ${msg.role === "user" ? "uav" : "ai"}`}>
            {msg.role === "user" ? "RF" : "SD"}
          </div>
          <MessageBubble content={msg.content} />
        </div>
      ))}
      <div ref={bottomRef} />
    </div>
  );
}
