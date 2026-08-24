"use client";

import { useState } from "react";
import {
  X,
  User,
  Shield,
  MapPin,
  Layers,
  Globe,
  Check,
  LogOut,
  Sparkles,
  ExternalLink,
  ChevronRight,
} from "lucide-react";
import { useFarmerProfile } from "@/hooks/useFarmerProfile";
import { useAuth } from "@/hooks/useAuth";
import { useLanguage } from "@/hooks/useLanguage";
import { PlotItem } from "@/lib/types";
import LanguageSelector from "../common/LanguageSelector";

interface FarmerAccountModalProps {
  isOpen: boolean;
  onClose: () => void;
  plots: PlotItem[];
  onOpenManageFields?: () => void;
}

export default function FarmerAccountModal({
  isOpen,
  onClose,
  plots,
  onOpenManageFields,
}: FarmerAccountModalProps) {
  const { profile, updateConsent } = useFarmerProfile();
  const { user, logout } = useAuth();
  const { t, formatNumber } = useLanguage();

  if (!isOpen) return null;

  const displayName = user?.name || profile?.display_name || "Arjun Kumar";
  const farmerId = user?.id || profile?.farmer_id || "farmer-demo";
  const initials = displayName
    .split(" ")
    .map((n) => n[0])
    .join("")
    .slice(0, 2)
    .toUpperCase();

  const handleToggleConsent = () => {
    updateConsent({
      data_sharing_with_partners: !profile?.consent?.data_sharing_with_partners,
    });
  };

  const handleToggleClimate = () => {
    updateConsent({
      climate_trend_aggregation: !profile?.consent?.climate_trend_aggregation,
    });
  };

  return (
    <div className="account-modal-overlay" onClick={onClose}>
      <div
        className="account-card-dialog animate-fade-in"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Modal Top Navigation */}
        <div className="account-card-header">
          <div className="account-header-left">
            <div className="account-avatar-circle">{initials}</div>
            <div className="account-title-box">
              <h3 className="account-farmer-name">{displayName}</h3>
              <span className="account-farmer-id">{t("account_farmer_id")}: {farmerId}</span>
            </div>
          </div>

          <button
            type="button"
            className="account-close-btn"
            onClick={onClose}
            aria-label={t("cancel")}
          >
            <X size={18} />
          </button>
        </div>

        <div className="account-card-body">
          {/* Status Badge */}
          <div className="account-status-row">
            <div className="account-badge active">
              <span className="account-badge-dot" />
              <span>{t("account_profile")}</span>
            </div>
            <div className="account-badge-plots">
              <Layers size={13} />
              <span>{formatNumber(plots.length)} {t("land_my_fields")}</span>
            </div>
          </div>

          {/* Account Details Grid */}
          <div className="account-info-section">
            <div className="account-info-item">
              <span className="info-label">{t("account_profile")}</span>
              <span className="info-value">
                {user?.region || "Meerut District"}
              </span>
            </div>

            <div className="account-info-item">
              <span className="info-label">{t("language_select")}</span>
              <div className="info-value-lang">
                <LanguageSelector variant="pill" />
              </div>
            </div>
          </div>

          {/* Data Privacy & Consent Preferences (Reuse Existing Identity API L0 Model) */}
          <div className="account-section-divider" />
          <div className="account-privacy-section">
            <div className="privacy-header">
              <Shield size={16} className="privacy-icon" />
              <span className="privacy-title">{t("account_data_privacy")}</span>
            </div>

            {/* Consent Item 1 */}
            <div className="consent-toggle-row">
              <div className="consent-text">
                <strong>{t("account_partner_sharing")}</strong>
                <span>{t("account_partner_sharing_desc")}</span>
              </div>
              <button
                type="button"
                className={`consent-switch ${profile?.consent?.data_sharing_with_partners ? "enabled" : ""}`}
                onClick={handleToggleConsent}
                aria-label={t("account_partner_sharing")}
              >
                <div className="switch-thumb" />
              </button>
            </div>

            {/* Consent Item 2 */}
            <div className="consent-toggle-row">
              <div className="consent-text">
                <strong>{t("account_climate_aggregation")}</strong>
                <span>{t("account_climate_aggregation_desc")}</span>
              </div>
              <button
                type="button"
                className={`consent-switch ${profile?.consent?.climate_trend_aggregation ? "enabled" : ""}`}
                onClick={handleToggleClimate}
                aria-label={t("account_climate_aggregation")}
              >
                <div className="switch-thumb" />
              </button>
            </div>
          </div>

          {/* Quick Shortcuts */}
          <div className="account-shortcuts-section">
            {onOpenManageFields && (
              <button
                type="button"
                className="account-shortcut-btn"
                onClick={() => {
                  onClose();
                  onOpenManageFields();
                }}
              >
                <div className="shortcut-left">
                  <Layers size={16} />
                  <span>{t("land_manage_title")}</span>
                </div>
                <ChevronRight size={16} className="shortcut-arrow" />
              </button>
            )}
          </div>

          {/* Footer: Logout */}
          <div className="account-card-footer">
            <button
              type="button"
              className="account-logout-btn"
              onClick={() => {
                logout();
                onClose();
                if (typeof window !== "undefined") {
                  window.location.href = "/?auth=true";
                }
              }}
            >
              <LogOut size={15} />
              <span>{t("auth_log_out")}</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
