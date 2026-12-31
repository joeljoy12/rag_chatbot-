import React, { useState } from "react";
import { X, Paperclip, CheckCircle } from "lucide-react";
import { API_BASE, getConversationId } from "../api";

export default function ConversationSupportModal({
  isOpen,
  onClose,
  messages = [],
}) {
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [issue, setIssue] = useState("");
  const [isSending, setIsSending] = useState(false);
  const [sent, setSent] = useState(false);
  const [error, setError] = useState("");

  if (!isOpen) return null;

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!name.trim() || !email.trim() || !issue.trim()) {
      return;
    }

    setIsSending(true);
    setError("");

    try {
      const response = await fetch(`${API_BASE}/support`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          name: name.trim(),
          email: email.trim(),
          issue: issue.trim(),
          conversation_id: getConversationId(),
          messages: messages.map((message) => ({
            role: message.role,
            content: message.content,
          })),
        }),
      });

      if (!response.ok) {
        throw new Error("Backend error");
      }

      setSent(true);
    } catch (err) {
      console.error("Support request failed:", err);
      setError("Could not send your request. Please try again.");
    } finally {
      setIsSending(false);
    }
  };

  const handleClose = () => {
    setSent(false);
    setIsSending(false);
    setError("");
    onClose();
  };

  return (
    <div className="cd-modal-overlay" onMouseDown={handleClose}>
      <div
        className="cd-support-modal"
        onMouseDown={(e) => e.stopPropagation()}
      >
        <div className="cd-modal-header">
          <div>
            <div className="cd-modal-title">
              Contact Support
            </div>

            <div className="cd-modal-description">
              We'll send your conversation to the support team.
            </div>
          </div>

          <button
            className="cd-modal-close"
            onClick={handleClose}
            aria-label="Close"
          >
            <X size={18} />
          </button>
        </div>

        {sent ? (
          <div className="cd-support-success">
            <div className="cd-success-icon">
              <CheckCircle size={22} />
            </div>

            <div className="cd-success-title">
              Request sent
            </div>

            <div className="cd-success-text">
              Your conversation has been sent to our support team.
              We'll get back to you as soon as possible.
            </div>

            <button
              className="cd-success-button"
              onClick={handleClose}
            >
              Done
            </button>
          </div>
        ) : (
          <form onSubmit={handleSubmit}>
            <div className="cd-form-group">
              <label>Name</label>

              <input
                type="text"
                placeholder="John Smith"
                value={name}
                onChange={(e) => setName(e.target.value)}
                required
              />
            </div>

            <div className="cd-form-group">
              <label>Email</label>

              <input
                type="email"
                placeholder="john@example.com"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
              />
            </div>

            <div className="cd-form-group">
              <label>What's the issue?</label>

              <textarea
                placeholder="Describe your problem..."
                rows={4}
                value={issue}
                onChange={(e) => setIssue(e.target.value)}
                required
              />
            </div>

            <div className="cd-conversation-attached">
              <div className="cd-attachment-icon">
                <Paperclip size={14} />
              </div>

              <div>
                <div className="cd-attachment-title">
                  Conversation attached
                </div>

                <div className="cd-attachment-count">
                  {messages.length} messages included
                </div>
              </div>
            </div>

            {error && (
              <div className="cd-support-error" role="alert">
                {error}
              </div>
            )}

            <button
              type="submit"
              className="cd-send-support"
              disabled={isSending}
            >
              {isSending ? "Sending..." : "Send to Support"}
            </button>
          </form>
        )}
      </div>
    </div>
  );
}
