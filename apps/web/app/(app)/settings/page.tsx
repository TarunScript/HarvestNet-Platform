"use client";

import { useRouter } from "next/navigation";
import { Globe, Ruler, Bell, Shield, Key, LogOut, ChevronRight, Sun, Moon, Sparkles } from "lucide-react";
import PageShell from "@/app/components/common/PageShell";
import LanguageSelector from "@/app/components/common/LanguageSelector";
import { useLanguage } from "@/hooks/useLanguage";
import { useAuth } from "@/hooks/useAuth";
import { useTheme } from "@/hooks/useTheme";

export default function SettingsPage() {
  const router = useRouter();
  const { t } = useLanguage();
  const { logout } = useAuth();
  const { theme, setTheme } = useTheme();

  const handleLogout = () => {
    logout();
    if (typeof window !== "undefined") {
      window.location.href = "/?auth=true";
    } else {
      router.push("/?auth=true");
    }
  };

  return (
    <PageShell
      title={t("nav_settings")}
      subtitle="Application preferences, localization & data security."
    >
      <div className="settings-human-layout">
        {/* 1. Appearance Section */}
        <section className="settings-section">
          <h2 className="app-section-title">Appearance</h2>

          <div className="settings-flat-group">
            <div className="settings-flat-row">
              <div className="settings-row-text">
                <strong className="settings-row-title">Theme</strong>
                <span className="settings-row-sub">Choose between Light and Dark interface appearance</span>
              </div>
              <div className="theme-toggle-container">
                <button
                  type="button"
                  className={`theme-pill-btn ${theme === "light" ? "active" : ""}`}
                  onClick={() => setTheme("light")}
                  aria-pressed={theme === "light"}
                >
                  <Sun size={15} />
                  <span>Light</span>
                </button>
                <button
                  type="button"
                  className={`theme-pill-btn ${theme === "dark" ? "active" : ""}`}
                  onClick={() => setTheme("dark")}
                  aria-pressed={theme === "dark"}
                >
                  <Moon size={15} />
                  <span>Dark</span>
                </button>
              </div>
            </div>
          </div>
        </section>

        <div className="settings-section-divider" />

        {/* 2. General Preferences Section */}
        <section className="settings-section">
          <h2 className="app-section-title">Preferences</h2>

          <div className="settings-flat-group">
            {/* Language */}
            <div className="settings-flat-row">
              <div className="settings-row-text">
                <strong className="settings-row-title">{t("nav_language")}</strong>
                <span className="settings-row-sub">Display language for navigation and advisories</span>
              </div>
              <LanguageSelector variant="pill" />
            </div>

            {/* Units */}
            <div className="settings-flat-row">
              <div className="settings-row-text">
                <strong className="settings-row-title">Measurement Units</strong>
                <span className="settings-row-sub">Acres, Metric (°C, mm, kg)</span>
              </div>
              <span className="settings-badge">Acres · Metric</span>
            </div>

            {/* Notifications */}
            <div className="settings-flat-row">
              <div className="settings-row-text">
                <strong className="settings-row-title">Risk Alerts & Notifications</strong>
                <span className="settings-row-sub">Pest outbreaks & extreme weather alerts</span>
              </div>
              <span className="settings-badge" style={{ color: "#16a34a", background: "#f0fdf4" }}>Active</span>
            </div>
          </div>
        </section>

        <div className="settings-section-divider" />

        {/* 2. Privacy & Security Section */}
        <section className="settings-section">
          <h2 className="app-section-title">Privacy & Account</h2>

          <div className="settings-flat-group">
            <div
              className="settings-flat-row clickable"
              onClick={() => router.push("/account")}
              role="button"
              tabIndex={0}
            >
              <div className="settings-row-text">
                <strong className="settings-row-title">{t("account_data_privacy")}</strong>
                <span className="settings-row-sub">Manage data sharing with agricultural partners</span>
              </div>
              <ChevronRight size={15} className="settings-chevron" />
            </div>

            <div
              className="settings-flat-row clickable"
              onClick={() => router.push("/account")}
              role="button"
              tabIndex={0}
            >
              <div className="settings-row-text">
                <strong className="settings-row-title">{t("account_profile")}</strong>
                <span className="settings-row-sub">Farmer profile and contact information</span>
              </div>
              <ChevronRight size={15} className="settings-chevron" />
            </div>

            {/* Logout */}
            <div className="settings-flat-row">
              <div className="settings-row-text">
                <strong className="settings-row-title">{t("nav_logout")}</strong>
                <span className="settings-row-sub">End session on this device</span>
              </div>
              <button
                type="button"
                className="app-btn-danger"
                onClick={handleLogout}
              >
                {t("nav_logout")}
              </button>
            </div>
          </div>
        </section>
      </div>
    </PageShell>
  );
}
