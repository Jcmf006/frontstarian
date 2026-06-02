import { useEffect, useLayoutEffect, useRef, useState } from "react";
import { Link } from "react-router-dom";
import { MessageBubble } from "./MessageBubble.jsx";
import { MessageCitations } from "./MessageCitations.jsx";
import { useAuth } from "../../auth/AuthContext.jsx";
import { canUpload } from "../../helpers/roles.js";

const STICK_THRESHOLD = 80;

function isEmptyContent(content) {
  if (!content) return true;
  const stripped = String(content).replace(/<[^>]+>/g, "").trim();
  return stripped.length === 0;
}

function EmptyAnswerCard() {
  const { user } = useAuth();
  const userCanUpload = canUpload(user?.role);

  return (
    <div className="empty-answer">
      <div className="empty-answer-icon" aria-hidden="true">📭</div>
      <div className="empty-answer-body">
        <p className="empty-answer-title">
          Não encontrei informações suficientes para responder isso.
        </p>
        <p className="empty-answer-hint">
          {userCanUpload
            ? "Envie um documento sobre o tema para que eu possa consultá-lo na próxima pergunta."
            : "Tente reformular a pergunta. Caso precise de novos documentos, peça a um administrador ou editor para enviá-los."}
        </p>
        {userCanUpload && (
          <Link to="/upload" className="empty-answer-btn">
            <span aria-hidden="true">📤</span>
            <span>Enviar arquivo</span>
          </Link>
        )}
      </div>
    </div>
  );
}

function isStreaming(messages) {
  return messages.some((m) => m.streaming);
}

export function Messages({ messages, userInitials = "?" }) {
  const containerRef            = useRef(null);
  const contentRef              = useRef(null);
  const [stickToBottom, setStick] = useState(true);
  const stickRef                = useRef(true);

  useEffect(() => { stickRef.current = stickToBottom; }, [stickToBottom]);

  useEffect(() => {
    const el = containerRef.current;
    if (!el) return;
    const onScroll = () => {
      const distance = el.scrollHeight - el.scrollTop - el.clientHeight;
      const atBottom = distance <= STICK_THRESHOLD;
      if (atBottom !== stickRef.current) setStick(atBottom);
    };
    el.addEventListener("scroll", onScroll, { passive: true });
    return () => el.removeEventListener("scroll", onScroll);
  }, []);

  useLayoutEffect(() => {
    if (!stickRef.current) return;
    const el = containerRef.current;
    if (!el) return;
    el.scrollTop = el.scrollHeight;
  }, [messages]);

  useEffect(() => {
    const el      = containerRef.current;
    const content = contentRef.current;
    if (!el || !content || typeof ResizeObserver === "undefined") return;
    const ro = new ResizeObserver(() => {
      if (!stickRef.current) return;
      el.scrollTop = el.scrollHeight;
    });
    ro.observe(content);
    return () => ro.disconnect();
  }, []);

  const streaming      = isStreaming(messages);
  const showJumpButton = streaming && !stickToBottom;

  function jumpToBottom() {
    const el = containerRef.current;
    if (!el) return;
    el.scrollTo({ top: el.scrollHeight, behavior: "smooth" });
    setStick(true);
  }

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
    <div className="messages-wrap">
      <div className="messages" ref={containerRef}>
        <div className="messages-content" ref={contentRef}>
        {messages.map((msg) => {
          const isAi    = msg.role === "ai";
          const isEmpty = isAi && !msg.streaming && isEmptyContent(msg.content);

          return (
            <div key={msg.id} className={`msg ${msg.role}`}>
              <div className={`msg-avatar ${msg.role === "user" ? "uav" : "ai"}`}>
                {msg.role === "user" ? userInitials : "SD"}
              </div>
              <div className="msg-body">
                {isEmpty ? (
                  <EmptyAnswerCard />
                ) : (
                  <>
                    <MessageBubble content={msg.content} streaming={msg.streaming} />
                    {isAi && <MessageCitations citations={msg.citations} />}
                  </>
                )}
              </div>
            </div>
          );
        })}
        </div>
      </div>
      {showJumpButton && (
        <button
          type="button"
          className="scroll-to-bottom"
          onClick={jumpToBottom}
          aria-label="Voltar para o final"
          title="Voltar para o final"
        >
          ↓
        </button>
      )}
    </div>
  );
}
