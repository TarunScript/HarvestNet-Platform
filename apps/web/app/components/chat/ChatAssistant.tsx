"use client";

import { useState, useRef, useEffect, useCallback } from "react";
import {
  ArrowUp,
  Mic,
  ChevronDown,
  Menu,
  Check,
  Sparkles,
} from "lucide-react";
import { ChatMessage as ChatMessageType } from "@/hooks/useChat";
import { PlotItem } from "@/lib/types";
import ChatMessage from "@/app/components/chat/ChatMessage";
import AttachmentMenu from "@/app/components/chat/ImageUpload";
import { useLanguage } from "@/hooks/useLanguage";

interface ChatAssistantProps {
  messages: ChatMessageType[];
  isTyping: boolean;
  isExpanded: boolean;
  onToggleExpand: () => void;
  onSendMessage: (content: string) => void;
  onSendImage: (dataUrl: string, text?: string) => void;
  onSuggestionClick: (suggestion: string) => void;
  currentField?: PlotItem | null;
  allPlots?: PlotItem[];
  onSelectPlot?: (plotId: string) => void;
  onMenuToggle?: () => void;
}

export default function ChatAssistant({
  messages,
  isTyping,
  isExpanded,
  onToggleExpand,
  onSendMessage,
  onSendImage,
  onSuggestionClick,
  currentField,
  allPlots = [],
  onSelectPlot,
  onMenuToggle,
}: ChatAssistantProps) {
  const { t } = useLanguage();
  const [input, setInput] = useState("");
  const [isFocused, setIsFocused] = useState(false);
  const [isListening, setIsListening] = useState(false);
  const [hasSentFirstMessage, setHasSentFirstMessage] = useState(false);
  const [chatFieldDropdownOpen, setChatFieldDropdownOpen] = useState(false);
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const textareaRef = useRef<HTMLTextAreaElement>(null);

  // Auto-grow textarea smoothly from 1 line (~44px) up to 200px
  const adjustTextareaHeight = useCallback(() => {
    const textarea = textareaRef.current;
    if (!textarea) return;
    textarea.style.height = "auto";
    const newHeight = Math.min(Math.max(textarea.scrollHeight, 24), 200);
    textarea.style.height = `${newHeight}px`;
  }, []);

  useEffect(() => {
    adjustTextareaHeight();
  }, [input, adjustTextareaHeight]);

  useEffect(() => {
    if (isExpanded) {
      messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
    }
  }, [messages, isTyping, isExpanded]);

  // Submit message
  const handleSend = useCallback(() => {
    if (input.trim()) {
      const text = input.trim();
      setInput("");
      setIsListening(false);
      if (textareaRef.current) {
        textareaRef.current.style.height = "auto";
      }

      setHasSentFirstMessage(true);
      onSendMessage(text);

      if (!isExpanded) {
        onToggleExpand();
      }
    }
  }, [input, onSendMessage, isExpanded, onToggleExpand]);

  const handleSendImage = useCallback(
    (dataUrl: string, text?: string) => {
      setHasSentFirstMessage(true);
      onSendImage(dataUrl, text);
      if (!isExpanded) {
        onToggleExpand();
      }
    },
    [onSendImage, isExpanded, onToggleExpand]
  );

  const handleKeyDown = useCallback(
    (e: React.KeyboardEvent<HTMLTextAreaElement>) => {
      // Enter without Shift -> Send message
      if (e.key === "Enter" && !e.shiftKey) {
        e.preventDefault();
        handleSend();
      }
      // Shift + Enter -> Default browser newline
    },
    [handleSend]
  );

  // Voice speech-to-text
  const toggleVoice = () => {
    if (!isListening) {
      setIsListening(true);
      if ("webkitSpeechRecognition" in window || "SpeechRecognition" in window) {
        try {
          const SpeechRec = (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;
          const rec = new SpeechRec();
          rec.continuous = false;
          rec.interimResults = true;
          rec.onresult = (evt: any) => {
            const transcript = Array.from(evt.results)
              .map((res: any) => res[0].transcript)
              .join("");
            setInput(transcript);
          };
          rec.onend = () => setIsListening(false);
          rec.onerror = () => setIsListening(false);
          rec.start();
        } catch {
          setTimeout(() => setIsListening(false), 4000);
        }
      } else {
        setTimeout(() => setIsListening(false), 3000);
      }
    } else {
      setIsListening(false);
    }
  };

  const placeholderText = isListening ? "Listening…" : "Ask anything";

  return (
    <>
      {/* 1. Backdrop when conversation view is expanded */}
      <div
        className={`bottom-sheet-backdrop ${isExpanded ? "active" : ""}`}
        onClick={onToggleExpand}
      />

      {/* 2. Slide-from-Bottom Modern ChatGPT-Style Sheet */}
      <div className={`chat-bottom-sheet ${isExpanded ? "open" : "closed"}`}>
        <div className="bottom-sheet-container">
          {/* Expanded Conversation View */}
          {isExpanded && (
            <div className="sheet-thread-area">
              {/* Sheet Drag / Grab Bar */}
              <div className="sheet-grab-bar" onClick={onToggleExpand}>
                <div className="sheet-pill-handle" />
              </div>

              {/* Chat Top Header */}
              <div className="sheet-header">
                {/* Left: Target Field Picker */}
                <div className="sheet-left-group">
                  {currentField && (
                    <div className="sheet-field-picker-wrap">
                      <button
                        type="button"
                        className="sheet-field-pill"
                        onClick={() => setChatFieldDropdownOpen(!chatFieldDropdownOpen)}
                        title="Change target field"
                      >
                        <strong>{currentField.name}</strong>
                        <span className="crop-tag">({currentField.crop})</span>
                        <ChevronDown
                          size={13}
                          className={`chevron ${chatFieldDropdownOpen ? "rotate" : ""}`}
                        />
                      </button>

                      {/* Field Dropdown in Chat Header */}
                      {chatFieldDropdownOpen && (
                        <div className="sheet-field-dropdown">
                          <div className="dropdown-header">
                            <span>{t("land_manage_title")}</span>
                          </div>
                          <div className="dropdown-list">
                            {allPlots.map((p) => {
                              const isSelected = currentField.id === p.id;
                              const loc = p.locationName || p.raw?.location_name || "Farm Field";
                              return (
                                <div
                                  key={p.id}
                                  className={`dropdown-field-item ${isSelected ? "selected" : ""}`}
                                  onClick={() => {
                                    onSelectPlot?.(p.id);
                                    setChatFieldDropdownOpen(false);
                                  }}
                                >
                                  <div className="field-item-main">
                                    <strong>{p.name}</strong>
                                    <span className="field-item-loc">{loc}</span>
                                  </div>
                                  {isSelected && <Check size={15} className="check-icon" />}
                                </div>
                              );
                            })}
                          </div>
                        </div>
                      )}
                    </div>
                  )}
                </div>

                {/* Right: Dismiss / Close Button */}
                <button
                  type="button"
                  className="sheet-close-btn"
                  onClick={onToggleExpand}
                  title="Minimize chat"
                  aria-label="Minimize chat"
                >
                  <ChevronDown size={18} />
                </button>
              </div>

              {/* Messages Scroll Area */}
              <div className="sheet-messages-scroll">
                {messages.map((msg) => (
                  <ChatMessage
                    key={msg.id}
                    message={msg}
                    onSuggestionClick={onSuggestionClick}
                  />
                ))}

                {/* Neutral Typing State */}
                {isTyping && (
                  <div className="gemini-typing-row">
                    <div className="gemini-typing-indicator">
                      <span />
                      <span />
                      <span />
                    </div>
                  </div>
                )}
                <div ref={messagesEndRef} />
              </div>
            </div>
          )}

          {/* 3. Centered Modern Composer: [ + | Ask anything | send/voice ] */}
          <div className="chat-composer-centered-bar">
            <div className="chat-composer-box">
              {/* Left: + Attachment Menu */}
              <AttachmentMenu onImageSelected={handleSendImage} />

                {/* Center: Dynamic Auto-Growing Textarea */}
                <textarea
                  ref={textareaRef}
                  rows={1}
                  className="chat-composer-textarea"
                  placeholder={placeholderText}
                  value={input}
                  onChange={(e) => setInput(e.target.value)}
                  onKeyDown={handleKeyDown}
                  onFocus={() => {
                    setIsFocused(true);
                    if (hasSentFirstMessage && !isExpanded) {
                      onToggleExpand();
                    }
                  }}
                  onBlur={() => setIsFocused(false)}
                />

                {/* Right: Send or Voice Button */}
                <div className="chat-composer-right-actions">
                  {input.trim().length > 0 ? (
                    <button
                      type="button"
                      className="chat-send-circle-btn"
                      onClick={handleSend}
                      title="Send message"
                      aria-label="Send message"
                    >
                      <ArrowUp size={16} />
                    </button>
                  ) : (
                    <button
                      type="button"
                      className={`chat-voice-action-btn ${isListening ? "listening" : ""}`}
                      onClick={toggleVoice}
                      title={isListening ? "Listening…" : "Voice input"}
                      aria-label="Voice input"
                    >
                      <Mic size={18} />
                    </button>
                  )}
                </div>
              </div>
            </div>
          </div>
        </div>
      </>
    );
  }
