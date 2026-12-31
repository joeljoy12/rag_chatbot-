import React, { useState, useRef, useEffect, useId } from "react";
import {
  X,
  MoreVertical,
  Send,
  Paperclip,
  ChevronDown,
  FileText,
  RotateCcw,
  LifeBuoy,
  LayoutDashboard,
  Circle,
  ArrowRight,
} from "lucide-react";
import ConversationSupportModal from "./components/ConversationSupportModal";
import { API_BASE, getConversationId, resetConversationId, setConversationId } from "./api";

/* ------------------------------------------------------------------ */
/*  Brand mark — a cloud with a small "spark" cut-out, used as logo,   */
/*  launcher icon, and per-message avatar.                             */
/* ------------------------------------------------------------------ */
function CloudMark({ size = 20 }) {
  const gid = useId();
  return (
    <svg width={size} height={size} viewBox="0 0 32 32" fill="none" xmlns="http://www.w3.org/2000/svg">
      <defs>
        <linearGradient id={gid} x1="4" y1="4" x2="28" y2="28" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#5B7CFF" />
          <stop offset="100%" stopColor="#2F46D6" />
        </linearGradient>
      </defs>
      <path
        d="M9.5 23C6.46 23 4 20.54 4 17.5c0-2.72 1.96-4.98 4.54-5.42C9.1 8.7 12.1 6 15.75 6c3.9 0 7.13 2.98 7.48 6.8.11-.01.22-.02.34-.02 2.87 0 5.2 2.33 5.2 5.2S26.44 23 23.57 23H9.5Z"
        fill={`url(#${gid})`}
      />
      <path d="M16 12.2 17 15l2.8 1-2.8 1-1 2.8-1-2.8-2.8-1 2.8-1 1-2.8Z" fill="white" />
    </svg>
  );
}

/* ------------------------------------------------------------------ */
/*  Minimal markdown-ish renderer: supports **bold** and "- " bullets  */
/* ------------------------------------------------------------------ */
function RichText({ text }) {
  const blocks = text.trim().split(/\n\n+/);
  return (
    <>
      {blocks.map((block, i) => {
        const lines = block.split("\n").filter(Boolean);
        const isList = lines.length > 0 && lines.every((l) => /^[-*]\s+/.test(l.trim()));
        if (isList) {
          return (
            <ul key={i} className="cd-list">
              {lines.map((l, j) => (
                <li key={j}>{formatInline(l.replace(/^[-*]\s+/, ""))}</li>
              ))}
            </ul>
          );
        }
        return (
          <p key={i} className="cd-p">
            {formatInline(block)}
          </p>
        );
      })}
    </>
  );
}
function formatInline(str) {
  const lines = str.split(/\r?\n/);

  return lines.map((line, i) => {
    const trimmed = line.trim();

    // Empty line
    if (!trimmed) {
      return <div key={i} style={{ height: "8px" }} />;
    }

    // ### Heading
    if (trimmed.startsWith("### ")) {
      return (
        <div
          key={i}
          style={{
            color: "#3d5aff",
            fontWeight: 700,
            fontSize: "16px",
            marginTop: "12px",
            marginBottom: "6px"
          }}
        >
          {trimmed.slice(4)}
        </div>
      );
    }

    // Numbered list: 1. Something
    const numberedMatch = trimmed.match(/^(\d+)\.\s+(.*)$/);

    if (numberedMatch) {
      return (
        <div
          key={i}
          style={{
            marginBottom: "6px"
          }}
        >
          <strong>{numberedMatch[1]}.</strong>{" "}
          {formatBold(numberedMatch[2])}
        </div>
      );
    }

    // Bullet list: - Something
    const bulletMatch = trimmed.match(/^[-*]\s+(.*)$/);

    if (bulletMatch) {
      return (
        <div
          key={i}
          style={{
            display: "flex",
            gap: "8px",
            marginBottom: "5px",
            paddingLeft: "8px"
          }}
        >
          <span>•</span>
          <span>{formatBold(bulletMatch[1])}</span>
        </div>
      );
    }

    // Normal text
    return (
      <div key={i} style={{ marginBottom: "6px" }}>
        {formatBold(trimmed)}
      </div>
    );
  });
}


function formatBold(text) {
  const parts = text.split(/(\*\*[^*]+\*\*)/g);

  return parts.map((part, i) => {
    if (part.startsWith("**") && part.endsWith("**")) {
      return (
        <strong
          key={i}
          style={{
            color: "#3d5aff",
            fontWeight: 700
          }}
        >
          {part.slice(2, -2)}
        </strong>
      );
    }

    return (
      <React.Fragment key={i}>
        {part.replace(/\\\*/g, "")}
      </React.Fragment>
    );
  });
}
/* ------------------------------------------------------------------ */
/*  Canned response bank (stand-in for a real RAG backend)             */
/* ------------------------------------------------------------------ */
const SUGGESTIONS = [
  "What is your refund policy?",
  "What are your pricing plans?",
  "How does CloudDesk AI work?",
  "How can I contact support?",
];


/* ------------------------------------------------------------------ */
/*  Sources — collapsible list under an AI message                     */
/* ------------------------------------------------------------------ */
function Sources({ items }) {
  const [open, setOpen] = useState(false);
  if (!items || items.length === 0) return null;
  return (
    <div className="cd-sources">
      <button className="cd-sources-toggle" onClick={() => setOpen((o) => !o)}>
        <span>Sources</span>
        <ChevronDown size={13} style={{ transform: open ? "rotate(180deg)" : "none", transition: "transform .18s ease" }} />
      </button>
      {open && (
        <div className="cd-sources-list">
          {items.map((s, i) => (
            <div className="cd-source-item" key={i}>
              <FileText size={13} strokeWidth={2} />
              <span>{s}</span>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}


/* ------------------------------------------------------------------ */
/*  Contact Support Card                                               */
/* ------------------------------------------------------------------ */

 function SupportCard({ onContactSupport }) {
  return (
    <div className="cd-support-card">
      <div className="cd-support-content">
        <div className="cd-support-title">
          Still have questions?
        </div>

        <div className="cd-support-subtitle">
          Our support team is happy to help.
        </div>

        <button
          className="cd-support-button"
          onClick={onContactSupport}
        >
          <span>Contact our team</span>
          <span className="cd-support-arrow">→</span>
        </button>
      </div>
    </div>
  );
}
/* ------------------------------------------------------------------ */
/*  A single message bubble                                            */
/* ------------------------------------------------------------------ */
function Message({ msg, onContactSupport }) {
  const isUser = msg.role === "user";

  return (
    <div className={`cd-row ${isUser ? "cd-row-user" : "cd-row-ai"}`}>
      {!isUser && (
        <div className="cd-avatar">
          <CloudMark size={16} />
        </div>
      )}

      <div
        className={`cd-bubble ${
          isUser
            ? "cd-bubble-user"
            : msg.isError
            ? "cd-bubble-error"
            : "cd-bubble-ai"
        }`}
      >
        <div className="cd-bubble-text">
          <RichText text={msg.content} />
        </div>

        {msg.isError && (
          <button
            className="cd-contact-inline"
            onClick={onContactSupport}
          >
            <LifeBuoy size={13} />
            Contact support
          </button>
        )}

        {!isUser && <Sources items={msg.sources} />}
      </div>
    </div>
  );
}
/* ------------------------------------------------------------------ */
/*  Typing indicator                                                    */
/* ------------------------------------------------------------------ */
function TypingIndicator() {
  return (
    <div className="cd-row cd-row-ai">
      <div className="cd-avatar">
        <CloudMark size={16} />
      </div>
      <div className="cd-bubble cd-bubble-ai cd-typing">
        <span className="cd-dots">
          <i /> <i /> <i />
        </span>
        <span className="cd-typing-text">CloudDesk AI is thinking...</span>
      </div>
    </div>
  );
}

/* ------------------------------------------------------------------ */
/*  Main widget                                                        */
/* ------------------------------------------------------------------ */
export default function CloudDeskChatWidget() {
  const [isOpen, setIsOpen] = useState(true);
  const [messages, setMessages] = useState([]);
  const [input, setInput] = useState("");
  const [isTyping, setIsTyping] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const [supportOpen, setSupportOpen] = useState(false);

  const endRef = useRef(null);
  const textareaRef = useRef(null);
  const idRef = useRef(0);
  const conversationIdRef = useRef(getConversationId());

  useEffect(() => {
    endRef.current?.scrollIntoView({ behavior: "smooth", block: "end" });
  }, [messages, isTyping, isOpen]);

  useEffect(() => {
    const conversationId = conversationIdRef.current;
    if (!conversationId) return;

    fetch(`${API_BASE}/conversations/${conversationId}`)
      .then((response) => (response.ok ? response.json() : null))
      .then((data) => {
        if (!data?.messages?.length) return;
        setMessages(
          data.messages.map((message, index) => ({
            id: message.id || index + 1,
            role: message.role,
            content: message.content,
            sources: message.sources || [],
            isError: message.is_error,
          }))
        );
        idRef.current = data.messages.length;
      })
      .catch(() => {});
  }, []);

  useEffect(() => {
    if (textareaRef.current) {
      textareaRef.current.style.height = "auto";
      textareaRef.current.style.height = Math.min(textareaRef.current.scrollHeight, 96) + "px";
    }
  }, [input]);

  function nextId() {
    idRef.current += 1;
    return idRef.current;
  }
async function send(text) {
    const trimmed = text.trim();

    if (!trimmed || isTyping) return;

    // Show user's message
    setMessages((m) => [
        ...m,
        {
            id: nextId(),
            role: "user",
            content: trimmed
        }
    ]);

    setInput("");
    setIsTyping(true);

    try {
        const response = await fetch(`${API_BASE}/chat`, {
            method: "POST",
            headers: {
                "Content-Type": "application/json"
            },
            body: JSON.stringify({
                question: trimmed,
                conversation_id: conversationIdRef.current
            })
        });

        if (!response.ok) {
            throw new Error("Backend error");
        }

        const data = await response.json();

        if (data.conversation_id) {
            conversationIdRef.current = data.conversation_id;
            setConversationId(data.conversation_id);
        }

        setIsTyping(false);

        setMessages((m) => [
            ...m,
            {
                id: nextId(),
                role: "ai",
                content: data.answer,
                sources: data.sources || []
            }
        ]);

    } catch (error) {

        console.error("Error:", error);

        setIsTyping(false);

        setMessages((m) => [
            ...m,
            {
                id: nextId(),
                role: "ai",
                content: "Sorry, I couldn't connect to CloudDesk AI.",
                sources: [],
                isError: true
            }
        ]);
    }
}


  function handleKeyDown(e) {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      send(input);
    }
  }

  function clearChat() {
    setMessages([]);
    conversationIdRef.current = resetConversationId();
    setMenuOpen(false);
  }

  const showWelcome = messages.length === 0 && !isTyping;

  return (
    <div className="cd-root">
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Manrope:wght@600;700;800&family=Inter:wght@400;500;600;700&display=swap');

        .cd-root {
          --cd-bg: #ffffff;
          --cd-surface: #f6f8fc;
          --cd-surface-2: #eef2fb;
          --cd-border: #e4e9f2;
          --cd-text: #12172b;
          --cd-text-muted: #667085;
          --cd-text-faint: #98a2b8;
          --cd-accent: #3d5aff;
          --cd-accent-dark: #2c43d1;
          --cd-accent-soft: #eef1ff;
          --cd-success: #17a34a;
          font-family: 'Inter', -apple-system, BlinkMacSystemFont, sans-serif;
          position: relative;
          min-height: 640px;
          display: flex;
          align-items: flex-end;
          justify-content: flex-end;
          padding: 24px;
        }
        .cd-root * { box-sizing: border-box; }
        .cd-brandfont { font-family: 'Manrope', 'Inter', sans-serif; }

        /* ---------- Launcher ---------- */
        .cd-launcher {
          width: 60px;
          height: 60px;
          border-radius: 50%;
          border: none;
          cursor: pointer;
          background: linear-gradient(135deg, var(--cd-accent), var(--cd-accent-dark));
          box-shadow: 0 10px 24px -6px rgba(61, 90, 255, 0.45), 0 2px 8px rgba(18, 23, 43, 0.08);
          display: flex;
          align-items: center;
          justify-content: center;
          position: relative;
          transition: transform .22s cubic-bezier(.34,1.56,.64,1), box-shadow .22s ease;
        }
        .cd-launcher:hover {
          transform: scale(1.06) translateY(-2px);
          box-shadow: 0 14px 30px -6px rgba(61, 90, 255, 0.55), 0 2px 8px rgba(18, 23, 43, 0.1);
        }
        .cd-launcher:focus-visible {
          outline: 2px solid var(--cd-accent-dark);
          outline-offset: 3px;
        }
        .cd-launcher-badge {
          position: absolute;
          top: -3px;
          right: -3px;
          width: 18px;
          height: 18px;
          border-radius: 50%;
          background: #ff4d4f;
          border: 2px solid #fff;
        }

        /* ---------- Panel ---------- */
        .cd-panel {
          width: 400px;
          max-width: calc(100vw - 32px);
          height: 620px;
          max-height: calc(100vh - 48px);
          background: var(--cd-bg);
          border-radius: 22px;
          border: 1px solid var(--cd-border);
          box-shadow: 0 24px 48px -12px rgba(18, 23, 43, 0.22), 0 4px 16px rgba(18, 23, 43, 0.06);
          display: flex;
          flex-direction: column;
          overflow: hidden;
          transform-origin: bottom right;
          animation: cd-pop .28s cubic-bezier(.2,.8,.3,1);
        }
        @keyframes cd-pop {
          from { opacity: 0; transform: scale(.92) translateY(16px); }
          to { opacity: 1; transform: scale(1) translateY(0); }
        }

        /* ---------- Header ---------- */
        .cd-header {
          display: flex;
          align-items: center;
          gap: 10px;
          padding: 14px 16px;
          border-bottom: 1px solid var(--cd-border);
          background: var(--cd-bg);
          flex-shrink: 0;
        }
        .cd-header-avatar {
          width: 36px;
          height: 36px;
          border-radius: 11px;
          background: linear-gradient(135deg, var(--cd-accent), var(--cd-accent-dark));
          display: flex;
          align-items: center;
          justify-content: center;
          flex-shrink: 0;
        }
        .cd-header-text { display: flex; flex-direction: column; min-width: 0; flex: 1; }
        .cd-header-title {
          font-size: 14.5px;
          font-weight: 700;
          color: var(--cd-text);
          line-height: 1.2;
        }
        .cd-header-status {
          display: flex;
          align-items: center;
          gap: 5px;
          font-size: 12px;
          color: var(--cd-text-muted);
          margin-top: 2px;
        }
        .cd-status-dot {
          width: 6px;
          height: 6px;
          border-radius: 50%;
          background: var(--cd-success);
          box-shadow: 0 0 0 3px rgba(23, 163, 74, 0.15);
        }
        .cd-header-actions { display: flex; align-items: center; gap: 2px; position: relative; }
        .cd-icon-btn {
          width: 30px;
          height: 30px;
          border-radius: 8px;
          border: none;
          background: transparent;
          color: var(--cd-text-muted);
          display: flex;
          align-items: center;
          justify-content: center;
          cursor: pointer;
          transition: background .15s ease, color .15s ease;
        }
        .cd-icon-btn:hover { background: var(--cd-surface); color: var(--cd-text); }
        .cd-icon-btn:focus-visible { outline: 2px solid var(--cd-accent); outline-offset: 1px; }

        .cd-menu {
          position: absolute;
          top: 36px;
          right: 0;
          background: var(--cd-bg);
          border: 1px solid var(--cd-border);
          border-radius: 12px;
          box-shadow: 0 12px 28px -8px rgba(18,23,43,0.18);
          padding: 6px;
          width: 190px;
          z-index: 5;
          animation: cd-menu-in .15s ease;
        }
        @keyframes cd-menu-in { from { opacity: 0; transform: translateY(-4px); } to { opacity: 1; transform: translateY(0); } }
        .cd-menu-item {
          width: 100%;
          display: flex;
          align-items: center;
          gap: 8px;
          padding: 8px 10px;
          border-radius: 8px;
          border: none;
          background: transparent;
          font-size: 13px;
          color: var(--cd-text);
          cursor: pointer;
          text-align: left;
          text-decoration: none;
        }
        .cd-menu-item:hover { background: var(--cd-surface); }

        /* ---------- Body / conversation ---------- */
        .cd-body {
          flex: 1;
          overflow-y: auto;
          padding: 18px 16px;
          display: flex;
          flex-direction: column;
          gap: 16px;
          background: var(--cd-bg);
        }
        .cd-body::-webkit-scrollbar { width: 6px; }
        .cd-body::-webkit-scrollbar-thumb { background: var(--cd-border); border-radius: 10px; }

        /* ---------- Welcome ---------- */
        .cd-welcome {
          margin: auto 0;
          text-align: center;
          padding: 8px 6px 4px;
          animation: cd-fade-up .35s ease;
        }
        .cd-welcome-icon {
          width: 52px;
          height: 52px;
          border-radius: 16px;
          background: var(--cd-accent-soft);
          display: flex;
          align-items: center;
          justify-content: center;
          margin: 0 auto 16px;
        }
        .cd-welcome-title {
          font-size: 19px;
          font-weight: 800;
          color: var(--cd-text);
          margin: 0 0 6px;
        }
        .cd-welcome-sub {
          font-size: 13.5px;
          color: var(--cd-text-muted);
          margin: 0 0 22px;
          line-height: 1.5;
          padding: 0 8px;
        }
        .cd-suggestions {
          display: flex;
          flex-direction: column;
          gap: 8px;
        }
        .cd-suggestion {
          width: 100%;
          text-align: left;
          padding: 11px 14px;
          border-radius: 12px;
          border: 1px solid var(--cd-border);
          background: var(--cd-surface);
          color: var(--cd-text);
          font-size: 13.5px;
          font-weight: 500;
          cursor: pointer;
          transition: border-color .15s ease, background .15s ease, transform .15s ease;
        }
        .cd-suggestion:hover {
          border-color: var(--cd-accent);
          background: var(--cd-accent-soft);
          transform: translateY(-1px);
        }
        .cd-suggestion:focus-visible { outline: 2px solid var(--cd-accent); outline-offset: 1px; }

        @keyframes cd-fade-up {
          from { opacity: 0; transform: translateY(8px); }
          to { opacity: 1; transform: translateY(0); }
        }

        /* ---------- Messages ---------- */
        .cd-row { display: flex; align-items: flex-end; gap: 8px; animation: cd-fade-up .25s ease; max-width: 100%; }
        .cd-row-user { justify-content: flex-end; }
        .cd-row-ai { justify-content: flex-start; }

        .cd-avatar {
          width: 26px;
          height: 26px;
          border-radius: 8px;
          background: linear-gradient(135deg, var(--cd-accent), var(--cd-accent-dark));
          display: flex;
          align-items: center;
          justify-content: center;
          flex-shrink: 0;
        }

        .cd-bubble {
          max-width: 82%;
          padding: 10px 13px;
          border-radius: 16px;
          font-size: 13.5px;
          line-height: 1.55;
        }
        .cd-bubble-user {
          background: var(--cd-accent);
          color: #ffffff;
          border-bottom-right-radius: 5px;
        }
        .cd-bubble-ai {
          background: var(--cd-surface);
          color: var(--cd-text);
          border: 1px solid var(--cd-border);
          border-bottom-left-radius: 5px;
        }
        .cd-bubble-error {
          background: var(--cd-surface);
          color: var(--cd-text);
          border: 1px solid var(--cd-border);
          border-bottom-left-radius: 5px;
        }
        .cd-p { margin: 0 0 8px; }
        .cd-p:last-child { margin-bottom: 0; }
        .cd-list { margin: 0 0 8px; padding-left: 18px; }
        .cd-list:last-child { margin-bottom: 0; }
        .cd-list li { margin-bottom: 3px; }

        .cd-contact-inline {
          margin-top: 8px;
          display: inline-flex;
          align-items: center;
          gap: 6px;
          background: var(--cd-accent-soft);
          color: var(--cd-accent-dark);
          border: none;
          border-radius: 9px;
          padding: 7px 11px;
          font-size: 12.5px;
          font-weight: 600;
          cursor: pointer;
        }
        .cd-contact-inline:hover { background: #e2e7ff; }

        /* ---------- Sources ---------- */
        .cd-sources { margin-top: 9px; padding-top: 9px; border-top: 1px solid var(--cd-border); }
        .cd-sources-toggle {
          display: flex;
          align-items: center;
          gap: 5px;
          background: none;
          border: none;
          padding: 0;
          font-size: 11.5px;
          font-weight: 600;
          color: var(--cd-text-muted);
          text-transform: uppercase;
          letter-spacing: .03em;
          cursor: pointer;
        }
        .cd-sources-toggle:hover { color: var(--cd-text); }
        .cd-sources-list { margin-top: 7px; display: flex; flex-direction: column; gap: 5px; }
        .cd-source-item {
          display: flex;
          align-items: center;
          gap: 6px;
          font-size: 12px;
          color: var(--cd-accent-dark);
          background: var(--cd-accent-soft);
          padding: 6px 9px;
          border-radius: 8px;
        }

        /* ---------- Typing indicator ---------- */
        .cd-typing { display: flex; align-items: center; gap: 8px; }
        .cd-dots { display: inline-flex; gap: 3px; }
        .cd-dots i {
          width: 5px;
          height: 5px;
          border-radius: 50%;
          background: var(--cd-text-faint);
          display: inline-block;
          animation: cd-bounce 1.2s infinite ease-in-out;
        }
        .cd-dots i:nth-child(2) { animation-delay: .15s; }
        .cd-dots i:nth-child(3) { animation-delay: .3s; }
        @keyframes cd-bounce {
          0%, 60%, 100% { transform: translateY(0); opacity: .5; }
          30% { transform: translateY(-4px); opacity: 1; }
        }
        .cd-typing-text { font-size: 12.5px; color: var(--cd-text-muted); font-style: normal; }

        /* ---------- Input area ---------- */
        .cd-input-area {
          flex-shrink: 0;
          border-top: 1px solid var(--cd-border);
          padding: 12px 14px 10px;
          background: var(--cd-bg);
        }
        .cd-input-row {
          display: flex;
          align-items: flex-end;
          gap: 6px;
          background: var(--cd-surface);
          border: 1px solid var(--cd-border);
          border-radius: 16px;
          padding: 6px 6px 6px 12px;
          transition: border-color .15s ease, box-shadow .15s ease;
        }
        .cd-input-row:focus-within {
          border-color: var(--cd-accent);
          box-shadow: 0 0 0 3px var(--cd-accent-soft);
        }
        .cd-textarea {
          flex: 1;
          resize: none;
          border: none;
          background: transparent;
          outline: none;
          font-family: inherit;
          font-size: 13.5px;
          color: var(--cd-text);
          line-height: 1.5;
          padding: 6px 0;
          max-height: 96px;
        }
        .cd-textarea::placeholder { color: var(--cd-text-faint); }
        .cd-attach-btn, .cd-send-btn {
          width: 32px;
          height: 32px;
          border-radius: 10px;
          border: none;
          display: flex;
          align-items: center;
          justify-content: center;
          cursor: pointer;
          flex-shrink: 0;
          transition: background .15s ease, opacity .15s ease, transform .1s ease;
        }
        .cd-attach-btn { background: transparent; color: var(--cd-text-faint); }
        .cd-attach-btn:hover { background: var(--cd-surface-2); color: var(--cd-text-muted); }
        .cd-send-btn { background: var(--cd-accent); color: #fff; }
        .cd-send-btn:hover:not(:disabled) { background: var(--cd-accent-dark); }
        .cd-send-btn:active:not(:disabled) { transform: scale(.92); }
        .cd-send-btn:disabled { background: var(--cd-surface-2); color: var(--cd-text-faint); cursor: not-allowed; }
        .cd-send-btn:focus-visible, .cd-attach-btn:focus-visible { outline: 2px solid var(--cd-accent); outline-offset: 1px; }

        .cd-footer {
          text-align: center;
          font-size: 11px;
          color: var(--cd-text-faint);
          padding-top: 9px;
        }

        @media (max-width: 460px) {
          .cd-root { padding: 12px; align-items: flex-end; justify-content: flex-end; }
          .cd-panel { width: 100%; height: calc(100vh - 24px); max-height: calc(100vh - 24px); border-radius: 18px; }
        }
      `}</style>

      {isOpen ? (
        <div className="cd-panel" role="dialog" aria-label="CloudDesk AI chat">
          {/* Header */}
          <div className="cd-header">
            <div className="cd-header-avatar">
              <CloudMark size={19} />
            </div>
            <div className="cd-header-text">
              <div className="cd-header-title cd-brandfont">CloudDesk AI</div>
              <div className="cd-header-status">
                <span className="cd-status-dot" />
                Online
              </div>
            </div>
            <div className="cd-header-actions">
              <button className="cd-icon-btn" aria-label="More options" onClick={() => setMenuOpen((o) => !o)}>
                <MoreVertical size={17} />
              </button>
              <button className="cd-icon-btn" aria-label="Close chat" onClick={() => setIsOpen(false)}>
                <X size={18} />
              </button>
              {menuOpen && (
                <div className="cd-menu">
                  <button className="cd-menu-item" onClick={clearChat}>
                    <RotateCcw size={14} />
                    Clear conversation
                  </button>
                  <button
                    className="cd-menu-item"
                    onClick={() => {
                      setMenuOpen(false);
                      send("How can I contact support?");
                    }}
                  >
                    <LifeBuoy size={14} />
                    Contact support
                  </button>
                  <a
                    className="cd-menu-item"
                    href="/admin"
                    target="_blank"
                    rel="noreferrer"
                    onClick={() => setMenuOpen(false)}
                  >
                    <LayoutDashboard size={14} />
                    Admin dashboard
                  </a>
                </div>
              )}
            </div>
          </div>

          {/* Body */}
          <div className="cd-body">
            {showWelcome ? (
              <div className="cd-welcome">
                <div className="cd-welcome-icon">
                  <CloudMark size={26} />
                </div>
                <h3 className="cd-welcome-title cd-brandfont">How can I help you?</h3>
                <p className="cd-welcome-sub">Ask me anything about our products, pricing, policies, or services.</p>
                <div className="cd-suggestions">
                  {SUGGESTIONS.map((s) => (
                    <button key={s} className="cd-suggestion" onClick={() => send(s)}>
                      {s}
                    </button>
                  ))}
                </div>
              </div>
            ) : (
              <>
   
{messages.map((m) => (
  <Message
    key={m.id}
    msg={m}
    onContactSupport={() => setSupportOpen(true)}
  />
))}

{messages.some((m) => m.role === "ai") && (
  <SupportCard
    onContactSupport={() => setSupportOpen(true)}
  />
)}

{isTyping && <TypingIndicator />}

              </>
            )}
            <div ref={endRef} />
          </div>

          
          <ConversationSupportModal
  isOpen={supportOpen}
  onClose={() => setSupportOpen(false)}
  messages={messages}
/>



          {/* Input */}
          <div className="cd-input-area">
            <div className="cd-input-row">
              <button className="cd-attach-btn" aria-label="Attach file" type="button">
                <Paperclip size={17} />
              </button>
              <textarea
                ref={textareaRef}
                className="cd-textarea"
                rows={1}
                placeholder="Ask CloudDesk AI..."
                value={input}
                onChange={(e) => setInput(e.target.value)}
                onKeyDown={handleKeyDown}
                aria-label="Message CloudDesk AI"
              />
              <button
                className="cd-send-btn"
                aria-label="Send message"
                disabled={!input.trim() || isTyping}
                onClick={() => send(input)}
              >
                <Send size={15} />
              </button>
            </div>
            <div className="cd-footer">Powered by CloudDesk AI</div>
          </div>
        </div>
      ) : (
        <button className="cd-launcher" aria-label="Open CloudDesk AI chat" onClick={() => setIsOpen(true)}>
          <CloudMark size={26} />
        </button>
      )}
    </div>
  );
}