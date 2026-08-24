"use client";

import {
  X,
  Plus,
  MessageSquare,
  Home,
  Layers,
  CloudSun,
  FlaskConical,
  User,
  Globe,
  Settings,
  HelpCircle,
  LogOut,
  Trash2,
} from "lucide-react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { ChatSession } from "@/hooks/useChat";
import { useAuth } from "@/hooks/useAuth";
import { useLanguage } from "@/hooks/useLanguage";
import LanguageSelector from "./common/LanguageSelector";

interface SecondaryMenuProps {
  isOpen: boolean;
  onClose: () => void;
  sessions?: ChatSession[];
  activeSessionId?: string;
  onSelectSession?: (id: string) => void;
  onNewSession?: () => void;
  onDeleteSession?: (id: string) => void;
  onOpenManageLand?: () => void;
  onOpenChat?: () => void;
}

function formatRelativeSessionTime(dateStr: string | undefined): string {
  if (!dateStr) return "Recently";
  if (dateStr.includes("Today") || dateStr.includes("Yesterday")) {
    return dateStr.split(",")[0];
  }
  const d = new Date(dateStr);
  if (isNaN(d.getTime())) return dateStr;
  const now = new Date();
  const diffDays = Math.floor((now.getTime() - d.getTime()) / (1000 * 60 * 60 * 24));
  if (diffDays < 1) return "Today";
  if (diffDays === 1) return "Yesterday";
  if (diffDays < 7) {
    const days = ["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"];
    return days[d.getDay()] || "This week";
  }
  return d.toLocaleDateString(undefined, { month: "short", day: "numeric" });
}

export default function SecondaryMenu({
  isOpen,
  onClose,
  sessions = [],
  activeSessionId,
  onSelectSession,
  onNewSession,
  onDeleteSession,
  onOpenManageLand,
  onOpenChat,
}: SecondaryMenuProps) {
  const { t } = useLanguage();
  const { logout } = useAuth();
  const router = useRouter();
  const pathname = usePathname();

  const handleLogout = () => {
    logout();
    onClose();
    if (typeof window !== "undefined") {
      window.location.href = "/?auth=true";
    } else {
      router.push("/?auth=true");
    }
  };

  const handleChatClick = (e: React.MouseEvent) => {
    if (pathname === "/") {
      e.preventDefault();
      onClose();
      onOpenChat?.();
    } else {
      onClose();
      router.push("/?openChat=true");
    }
  };

  return (
    <>
      {isOpen && <div className="gemini-sidebar-backdrop" onClick={onClose} />}

      <aside className={`gemini-sidebar ${isOpen ? "open" : ""}`}>
        {/* Menu Header */}
        <div className="gemini-sidebar-header">
          <div className="gemini-sidebar-brand">
            <span className="brand-dot" />
            <span className="brand-name">HarvestNet</span>
          </div>

          <button
            type="button"
            className="gemini-sidebar-close"
            onClick={onClose}
            aria-label={t("close")}
          >
            <X size={17} />
          </button>
        </div>

        {/* Scrollable Navigation Area */}
        <div className="gemini-sidebar-scroll">
          {/* 1. Recent Chats Section (Positioned Top) */}
          <div className="gemini-sidebar-section" style={{ paddingTop: 8 }}>
            <div className="gemini-chat-section-header">
              <span className="gemini-sidebar-section-title">Recent chats</span>
              {onNewSession && (
                <button
                  type="button"
                  className="gemini-mini-new-chat-btn"
                  onClick={() => {
                    onNewSession();
                    onClose();
                    onOpenChat?.();
                  }}
                  title="New chat"
                >
                  <Plus size={13} />
                  <span>New</span>
                </button>
              )}
            </div>

            {sessions.length > 0 ? (
              <div className="gemini-history-list">
                {sessions.map((sess) => (
                  <div
                    key={sess.id}
                    className={`gemini-history-item ${sess.id === activeSessionId ? "active" : ""}`}
                    onClick={() => {
                      onSelectSession?.(sess.id);
                      onClose();
                      onOpenChat?.();
                    }}
                  >
                    <MessageSquare size={14} className="gemini-history-icon" />
                    <div className="gemini-history-content-col">
                      <span className="gemini-history-title">{sess.title}</span>
                      <span className="gemini-history-meta">
                        {formatRelativeSessionTime(sess.createdAt)}
                      </span>
                    </div>
                    {sessions.length > 1 && (
                      <button
                        type="button"
                        className="gemini-history-delete"
                        onClick={(e) => {
                          e.stopPropagation();
                          onDeleteSession?.(sess.id);
                        }}
                        title={t("delete")}
                      >
                        <Trash2 size={12} />
                      </button>
                    )}
                  </div>
                ))}
              </div>
            ) : (
              <p className="gemini-no-history">No recent conversations</p>
            )}
          </div>

          {/* Divider separating Recent Chats from Main Menu */}
          <div className="gemini-sidebar-divider" />

          {/* 2. Main Menu Navigation Section */}
          <nav className="gemini-nav-section">
            <span className="gemini-section-label">{t("menu")}</span>

            {/* A. Chats Navigation Link */}
            <button
              type="button"
              className="gemini-nav-row"
              style={{ width: "100%", background: "none", border: "none", textAlign: "left", cursor: "pointer" }}
              onClick={handleChatClick}
            >
              <MessageSquare size={17} className="gemini-nav-icon" />
              <span className="gemini-nav-label">Chats</span>
            </button>

            {/* B. Home */}
            <Link
              href="/"
              className={`gemini-nav-row ${pathname === "/" ? "active" : ""}`}
              onClick={onClose}
            >
              <Home size={17} className="gemini-nav-icon" />
              <span className="gemini-nav-label">{t("nav_home")}</span>
            </Link>

            {/* C. Manage Land -> Full Dedicated Page */}
            <Link
              href="/field-overview"
              className={`gemini-nav-row ${pathname === "/field-overview" ? "active" : ""}`}
              onClick={onClose}
            >
              <Layers size={17} className="gemini-nav-icon" />
              <span className="gemini-nav-label">{t("nav_manage_land")}</span>
            </Link>

            {/* D. Weather Forecast */}
            <Link
              href="/weather"
              className={`gemini-nav-row ${pathname === "/weather" ? "active" : ""}`}
              onClick={onClose}
            >
              <CloudSun size={17} className="gemini-nav-icon" />
              <span className="gemini-nav-label">{t("nav_weather")}</span>
            </Link>

            {/* E. Soil Health */}
            <Link
              href="/soil-health"
              className={`gemini-nav-row ${pathname === "/soil-health" ? "active" : ""}`}
              onClick={onClose}
            >
              <FlaskConical size={17} className="gemini-nav-icon" />
              <span className="gemini-nav-label">{t("nav_soil_health")}</span>
            </Link>

            {/* F. Account */}
            <Link
              href="/account"
              className={`gemini-nav-row ${pathname === "/account" ? "active" : ""}`}
              onClick={onClose}
            >
              <User size={17} className="gemini-nav-icon" />
              <span className="gemini-nav-label">{t("nav_account")}</span>
            </Link>

            {/* G. Language Selector Row */}
            <div className="gemini-nav-row lang-row">
              <div className="lang-row-left">
                <Globe size={17} className="gemini-nav-icon" />
                <span className="gemini-nav-label">{t("nav_language")}</span>
              </div>
              <LanguageSelector variant="pill" />
            </div>

            {/* H. Settings */}
            <Link
              href="/settings"
              className={`gemini-nav-row ${pathname === "/settings" ? "active" : ""}`}
              onClick={onClose}
            >
              <Settings size={17} className="gemini-nav-icon" />
              <span className="gemini-nav-label">{t("nav_settings")}</span>
            </Link>

            {/* I. Help & Advisory */}
            <Link
              href="/advisory"
              className={`gemini-nav-row ${pathname === "/advisory" ? "active" : ""}`}
              onClick={onClose}
            >
              <HelpCircle size={17} className="gemini-nav-icon" />
              <span className="gemini-nav-label">{t("nav_help")}</span>
            </Link>

            {/* J. Log out */}
            <button
              type="button"
              className="gemini-nav-row logout-row"
              onClick={handleLogout}
            >
              <LogOut size={17} className="gemini-nav-icon" />
              <span className="gemini-nav-label">{t("nav_logout")}</span>
            </button>
          </nav>
        </div>
      </aside>
    </>
  );
}
