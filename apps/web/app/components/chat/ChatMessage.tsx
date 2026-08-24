"use client";

import { ChatMessage as ChatMessageType } from "@/hooks/useChat";

interface ChatMessageProps {
  message: ChatMessageType;
  onSuggestionClick?: (suggestion: string) => void;
}

export default function ChatMessage({ message, onSuggestionClick }: ChatMessageProps) {
  const isUser = message.role === "user";

  return (
    <div className={`chat-msg ${isUser ? "chat-msg-user" : "chat-msg-assistant"}`}>
      <div className="chat-msg-content">
        {/* Uploaded photo/image preview if present */}
        {message.imageUrl && (
          <div className="chat-msg-image">
            <img src={message.imageUrl} alt="Uploaded attachment" />
          </div>
        )}

        {/* Text content with markdown-like formatting */}
        <div
          className="chat-msg-text"
          dangerouslySetInnerHTML={{ __html: formatMarkdown(message.content) }}
        />

        {/* Actionable Suggestions / Follow-up chips */}
        {message.suggestions && message.suggestions.length > 0 && (
          <div className="chat-msg-suggestions">
            {message.suggestions.map((s, i) => (
              <button
                key={i}
                type="button"
                className="chat-suggestion-chip"
                onClick={() => onSuggestionClick?.(s)}
              >
                {s}
              </button>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

// ─── Clean Markdown → HTML Formatter ──────────────────────────────
function formatMarkdown(text: string): string {
  return text
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    // Bold
    .replace(/\*\*(.+?)\*\*/g, "<strong>$1</strong>")
    // Italic
    .replace(/\*(.+?)\*/g, "<em>$1</em>")
    // Bullet points
    .replace(/^[•\-]\s+(.+)$/gm, "<li>$1</li>")
    // Blockquotes
    .replace(/^&gt;\s+(.+)$/gm, '<div class="chat-blockquote">$1</div>')
    // Line breaks
    .replace(/\n\n/g, "<br/><br/>")
    .replace(/\n/g, "<br/>")
    // Wrap <li> in <ul>
    .replace(/(<li>[\s\S]*?<\/li>)/g, (match) => {
      if (!match.startsWith("<ul>")) return `<ul>${match}</ul>`;
      return match;
    });
}
