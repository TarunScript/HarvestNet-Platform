"use client";

import { useLocation } from "@/hooks/useLocation";
import { useLanguage } from "@/hooks/useLanguage";
import LanguageSelector from "./common/LanguageSelector";

export default function Topbar() {
  const { locationName, isLocating, detectLocation } = useLocation();
  const { t } = useLanguage();

  return (
    <div className="topbar">
      <div className="topbar-left">
        <button
          onClick={detectLocation}
          className="location-badge"
          style={{ cursor: "pointer", border: "1px solid var(--green-400)", background: "var(--green-50)" }}
          title={t("use_current_location")}
        >
          <span>📍</span>
          {isLocating ? t("loading") : locationName}
          <span style={{ fontSize: 11, color: "var(--green-700)", textDecoration: "underline", marginLeft: 4 }}>
            {isLocating ? "⏳" : t("continue")}
          </span>
        </button>

        <LanguageSelector variant="pill" />
      </div>

      <div className="topbar-right">
        <div className="user-badge">
          <span>Arjun Kumar</span>
          <div className="user-avatar">AK</div>
        </div>
      </div>
    </div>
  );
}
