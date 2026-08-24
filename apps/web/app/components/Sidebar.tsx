"use client";

import { useState } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import {
  Home,
  Layers,
  CloudSun,
  FlaskConical,
  MapPin,
  User,
  Globe,
  Settings,
  HelpCircle,
  LogOut,
  Menu,
  X,
} from "lucide-react";
import { useLanguage } from "@/hooks/useLanguage";
import { useAuth } from "@/hooks/useAuth";
import LanguageSelector from "./common/LanguageSelector";

export default function Sidebar() {
  const pathname = usePathname();
  const router = useRouter();
  const [isOpen, setIsOpen] = useState(false);
  const { t } = useLanguage();
  const { logout } = useAuth();

  const handleLogout = () => {
    logout();
    setIsOpen(false);
    if (typeof window !== "undefined") {
      window.location.href = "/?auth=true";
    } else {
      router.push("/?auth=true");
    }
  };

  return (
    <>
      {/* Mobile Menu Toggle Button */}
      <button
        type="button"
        className="app-mobile-nav-toggle"
        onClick={() => setIsOpen(!isOpen)}
        aria-label="Toggle Navigation Menu"
      >
        {isOpen ? <X size={20} /> : <Menu size={20} />}
      </button>

      {/* Backdrop overlay for mobile drawer */}
      {isOpen && (
        <div
          className="app-mobile-nav-backdrop"
          onClick={() => setIsOpen(false)}
        />
      )}

      {/* Unified Google-Style Sidebar */}
      <aside className={`app-sidebar ${isOpen ? "open" : ""}`}>
        <div className="app-sidebar-header">
          <Link href="/" className="app-sidebar-brand" onClick={() => setIsOpen(false)}>
            <span className="brand-dot" />
            <span className="brand-title">HarvestNet</span>
          </Link>
        </div>

        <nav className="app-sidebar-nav">
          {/* 1. Home */}
          <Link
            href="/"
            className={`app-sidebar-link ${pathname === "/" ? "active" : ""}`}
            onClick={() => setIsOpen(false)}
          >
            <Home size={18} />
            <span>{t("nav_home")}</span>
          </Link>

          {/* 2. Manage Land */}
          <Link
            href="/field-overview"
            className={`app-sidebar-link ${pathname === "/field-overview" ? "active" : ""}`}
            onClick={() => setIsOpen(false)}
          >
            <Layers size={18} />
            <span>{t("nav_manage_land")}</span>
          </Link>

          {/* 3. Weather Forecast */}
          <Link
            href="/weather"
            className={`app-sidebar-link ${pathname === "/weather" ? "active" : ""}`}
            onClick={() => setIsOpen(false)}
          >
            <CloudSun size={18} />
            <span>{t("nav_weather")}</span>
          </Link>

          {/* 4. Soil Health */}
          <Link
            href="/soil-health"
            className={`app-sidebar-link ${pathname === "/soil-health" ? "active" : ""}`}
            onClick={() => setIsOpen(false)}
          >
            <FlaskConical size={18} />
            <span>{t("nav_soil_health")}</span>
          </Link>

          {/* 5. Account */}
          <Link
            href="/account"
            className={`app-sidebar-link ${pathname === "/account" ? "active" : ""}`}
            onClick={() => setIsOpen(false)}
          >
            <User size={18} />
            <span>{t("nav_account")}</span>
          </Link>

          {/* 7. Language Selector */}
          <div className="app-sidebar-lang-row">
            <div className="lang-label-group">
              <Globe size={18} />
              <span>{t("nav_language")}</span>
            </div>
            <LanguageSelector variant="pill" />
          </div>

          {/* 8. Settings */}
          <Link
            href="/settings"
            className={`app-sidebar-link ${pathname === "/settings" ? "active" : ""}`}
            onClick={() => setIsOpen(false)}
          >
            <Settings size={18} />
            <span>{t("nav_settings")}</span>
          </Link>

          {/* 9. Help & Advisory */}
          <Link
            href="/advisory"
            className={`app-sidebar-link ${pathname === "/advisory" ? "active" : ""}`}
            onClick={() => setIsOpen(false)}
          >
            <HelpCircle size={18} />
            <span>{t("nav_help")}</span>
          </Link>

          {/* 10. Log Out */}
          <button
            type="button"
            className="app-sidebar-link logout-btn"
            onClick={handleLogout}
          >
            <LogOut size={18} />
            <span>{t("nav_logout")}</span>
          </button>
        </nav>
      </aside>
    </>
  );
}
