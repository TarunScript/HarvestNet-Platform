"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import {
  MapPin,
  ChevronRight,
  Plus,
  LogOut,
  Shield,
  Layers,
  Globe,
  SlidersHorizontal,
} from "lucide-react";
import PageShell from "@/app/components/common/PageShell";
import { useFarmerProfile } from "@/hooks/useFarmerProfile";
import { useAuth } from "@/hooks/useAuth";
import { usePlots } from "@/hooks/usePlots";
import { useLanguage } from "@/hooks/useLanguage";
import LanguageSelector from "../components/common/LanguageSelector";

export default function AccountPage() {
  const router = useRouter();
  const { profile, updateConsent } = useFarmerProfile();
  const { user, logout } = useAuth();
  const { plots } = usePlots(user?.id);
  const { t, formatNumber } = useLanguage();

  const [isLoggingOut, setIsLoggingOut] = useState(false);

  const displayName = user?.name || profile?.display_name || "Arjun Kumar";
  const farmerId = user?.id || profile?.farmer_id || "farmer-demo";
  const phoneOrEmail = user?.phoneOrEmail || "+91 98765 43210";
  const locationName = user?.region || "Meerut District, Uttar Pradesh";

  const initials = displayName
    .split(" ")
    .map((n) => n[0])
    .join("")
    .slice(0, 2)
    .toUpperCase();

  const handleTogglePartnerSharing = () => {
    updateConsent({
      data_sharing_with_partners: !profile?.consent?.data_sharing_with_partners,
    });
  };

  const handleToggleClimate = () => {
    updateConsent({
      climate_trend_aggregation: !profile?.consent?.climate_trend_aggregation,
    });
  };

  const handleLogout = () => {
    setIsLoggingOut(true);
    logout();
    setTimeout(() => {
      if (typeof window !== "undefined") {
        window.location.href = "/?auth=true";
      } else {
        router.push("/?auth=true");
      }
    }, 150);
  };

  const handleSelectLand = (plotId: string) => {
    router.push(`/?selectedPlotId=${plotId}&openManage=true`);
  };

  const handleAddNewLand = () => {
    router.push("/?addLand=true");
  };

  return (
    <PageShell
      title={t("account_title")}
      subtitle="Farmer identity, registered parcels & research consent."
    >
      <div className="account-human-layout">
        {/* 1. Profile Identity Header (Open, No Heavy Card) */}
        <section className="account-identity-row">
          <div className="account-avatar-circle">
            <span>{initials}</span>
          </div>

          <div className="account-identity-info">
            <h2 className="account-farmer-name">{displayName}</h2>
            <p className="account-contact-line">
              <span>{phoneOrEmail}</span>
              <span className="dot-sep">·</span>
              <span className="farmer-id-tag">ID: {farmerId}</span>
            </p>
            <p className="account-loc-line">
              <MapPin size={13} />
              <span>{locationName}</span>
            </p>
          </div>
        </section>

        <div className="account-section-divider" />

        {/* 2. Registered Lands Section (Clean flat list) */}
        <section className="account-fields-section">
          <div className="account-section-title-row">
            <h3 className="app-section-title">{t("account_my_lands")}</h3>
            <button
              type="button"
              className="app-btn-secondary"
              style={{ height: 32, padding: "0 10px", fontSize: 13 }}
              onClick={handleAddNewLand}
            >
              <Plus size={13} />
              <span>{t("land_add_new")}</span>
            </button>
          </div>

          <div className="account-lands-list">
            {plots.length === 0 ? (
              <p className="account-empty-text">{t("land_no_fields")}</p>
            ) : (
              plots.map((plot) => (
                <div
                  key={plot.id}
                  className="account-land-flat-row"
                  onClick={() => handleSelectLand(plot.id)}
                  role="button"
                  tabIndex={0}
                >
                  <div className="account-land-info">
                    <strong className="account-land-name">{plot.name}</strong>
                    <span className="account-land-meta">{plot.crop} · {plot.area}</span>
                  </div>
                  <ChevronRight size={15} className="account-chevron" />
                </div>
              ))
            )}
          </div>
        </section>

        <div className="account-section-divider" />

        {/* 3. Data Privacy & Consent Switches (Subtle rows) */}
        <section className="account-consent-section">
          <h3 className="app-section-title">{t("account_data_privacy")}</h3>

          <div className="consent-rows-group">
            {/* Agronomic Research Sharing */}
            <div className="consent-flat-row">
              <div className="consent-text-box">
                <strong className="consent-title">{t("account_partner_sharing")}</strong>
                <p className="consent-desc">{t("account_partner_sharing_desc")}</p>
              </div>
              <button
                type="button"
                className={`consent-toggle-switch ${profile?.consent?.data_sharing_with_partners ? "on" : "off"}`}
                onClick={handleTogglePartnerSharing}
                aria-label="Toggle Agronomic Research Sharing"
              >
                <span className="toggle-thumb" />
              </button>
            </div>

            {/* Climate Trend Aggregation */}
            <div className="consent-flat-row">
              <div className="consent-text-box">
                <strong className="consent-title">{t("account_climate_aggregation")}</strong>
                <p className="consent-desc">{t("account_climate_aggregation_desc")}</p>
              </div>
              <button
                type="button"
                className={`consent-toggle-switch ${profile?.consent?.climate_trend_aggregation ? "on" : "off"}`}
                onClick={handleToggleClimate}
                aria-label="Toggle Climate Trend Aggregation"
              >
                <span className="toggle-thumb" />
              </button>
            </div>
          </div>
        </section>

        <div className="account-section-divider" />

        {/* 4. Session & Logout Action */}
        <section className="account-logout-section">
          <button
            type="button"
            className="account-logout-btn"
            onClick={handleLogout}
            disabled={isLoggingOut}
          >
            <LogOut size={16} />
            <span>{isLoggingOut ? t("loading") : t("nav_logout")}</span>
          </button>
        </section>
      </div>
    </PageShell>
  );
}
