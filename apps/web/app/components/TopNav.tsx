"use client";

import { useState } from "react";
import Link from "next/link";
import { PlotItem } from "@/lib/types";
import { AuthUser } from "@/hooks/useAuth";
import {
  Menu,
  ChevronDown,
  Sparkles,
  MapPin,
  Plus,
  LogOut,
  User,
} from "lucide-react";
import { useLanguage } from "@/hooks/useLanguage";

interface TopNavProps {
  fields: PlotItem[];
  selectedField: PlotItem | null;
  selectedIndex: number;
  onSelectField: (index: number) => void;
  onMenuToggle: () => void;
  onOpenLandModal: () => void;
  onOpenAuthModal: () => void;
  user: AuthUser | null;
  onLogout: () => void;
}

export default function TopNav({
  fields,
  selectedField,
  selectedIndex,
  onSelectField,
  onMenuToggle,
  onOpenLandModal,
  onOpenAuthModal,
  user,
  onLogout,
}: TopNavProps) {
  const { t } = useLanguage();
  const [fieldDropdownOpen, setFieldDropdownOpen] = useState(false);
  const [userDropdownOpen, setUserDropdownOpen] = useState(false);

  return (
    <header className="gemini-header">
      {/* Left: Gemini Menu Hamburger + Brand */}
      <div className="gemini-header-left">
        <button
          className="gemini-menu-btn"
          onClick={onMenuToggle}
          aria-label="Main menu"
          title="Open conversation history & menu"
        >
          <Menu size={20} />
        </button>

        <Link href="/" className="gemini-brand-link">
          <span className="gemini-brand-title">HarvestNet</span>
          <div className="gemini-model-badge">
            <span>2.0 Flash</span>
            <ChevronDown size={11} />
          </div>
        </Link>
      </div>

      {/* Center: Minimal Field Pill */}
      <div className="gemini-header-center">
        <div className="gemini-field-picker-wrapper">
          <button
            className="gemini-field-pill"
            onClick={() => setFieldDropdownOpen(!fieldDropdownOpen)}
          >
            <MapPin size={14} className="gemini-pin-icon" />
            <span className="gemini-field-pill-name">
              {selectedField?.name || t("map_select_field")}
            </span>
            <ChevronDown size={12} className={`gemini-chevron ${fieldDropdownOpen ? "open" : ""}`} />
          </button>

          {fieldDropdownOpen && (
            <>
              <div className="gemini-backdrop" onClick={() => setFieldDropdownOpen(false)} />
              <div className="gemini-field-dropdown">
                <div className="gemini-dropdown-title">
                  <span>{t("land_my_fields")}</span>
                  <button
                    className="gemini-add-field-btn"
                    onClick={() => {
                      setFieldDropdownOpen(false);
                      onOpenLandModal();
                    }}
                  >
                    <Plus size={12} /> {t("land_add_new")}
                  </button>
                </div>

                {fields.map((f, i) => (
                  <button
                    key={f.id}
                    className={`gemini-field-item ${i === selectedIndex ? "active" : ""}`}
                    onClick={() => {
                      onSelectField(i);
                      setFieldDropdownOpen(false);
                    }}
                  >
                    <div className="gemini-field-info">
                      <strong>{f.name}</strong>
                      <span>{t(`crop_${f.crop.toLowerCase()}`) || f.crop} · {f.area}</span>
                    </div>
                    <span className={`gemini-field-status ${f.statusClass}`}>
                      {f.status}
                    </span>
                  </button>
                ))}

                <div
                  className="gemini-dropdown-footer"
                  onClick={() => {
                    setFieldDropdownOpen(false);
                    onOpenLandModal();
                  }}
                >
                  <Plus size={14} />
                  <span>+ {t("land_draw_boundary")}</span>
                </div>
              </div>
            </>
          )}
        </div>
      </div>

      {/* Right: User Profile Avatar */}
      <div className="gemini-header-right">
        <div className="gemini-user-wrapper">
          <button
            className="gemini-avatar-btn"
            onClick={() => (user ? setUserDropdownOpen(!userDropdownOpen) : onOpenAuthModal())}
            title={user ? user.name : t("auth_sign_in")}
          >
            {user ? (
              <div className="gemini-avatar-circle">
                {user.name.slice(0, 2).toUpperCase()}
              </div>
            ) : (
              <div className="gemini-avatar-circle login">
                <User size={16} />
              </div>
            )}
          </button>

          {userDropdownOpen && (
            <>
              <div className="gemini-backdrop" onClick={() => setUserDropdownOpen(false)} />
              <div className="gemini-user-menu">
                <div className="gemini-user-info">
                  <strong>{user?.name || "Farmer"}</strong>
                  <span>{user?.phoneOrEmail}</span>
                  <span className="gemini-user-region">{user?.country || "India"}</span>
                </div>
                <hr />
                <button
                  className="gemini-menu-item"
                  onClick={() => {
                    setUserDropdownOpen(false);
                    onOpenLandModal();
                  }}
                >
                  <MapPin size={14} />
                  <span>{t("land_add_new")}</span>
                </button>
                <button
                  className="gemini-menu-item"
                  onClick={() => {
                    setUserDropdownOpen(false);
                    onLogout();
                    onOpenAuthModal();
                  }}
                >
                  <LogOut size={14} />
                  <span>{t("auth_log_out")}</span>
                </button>
              </div>
            </>
          )}
        </div>
      </div>
    </header>
  );
}
