"use client";

import { useRouter } from "next/navigation";
import { useFarmerProfile } from "@/hooks/useFarmerProfile";
import { useAuth } from "@/hooks/useAuth";
import { usePlots } from "@/hooks/usePlots";
import { Shield, Layers, LogOut, ChevronRight, MapPin } from "lucide-react";

export default function ProfilePage() {
  const router = useRouter();
  const { profile, updateConsent } = useFarmerProfile();
  const { user, logout } = useAuth();
  const { plots } = usePlots(user?.id);

  const displayName = user?.name || profile?.display_name || "Arjun Kumar";
  const phoneOrEmail = user?.phoneOrEmail || "+91 98765 43210";

  const handleTogglePartnerSharing = () => {
    updateConsent({
      data_sharing_with_partners: !profile?.consent?.data_sharing_with_partners,
    });
  };

  const handleLogout = () => {
    logout();
    router.push("/?auth=true");
  };

  return (
    <div className="page-content">
      <div style={{ marginBottom: 24 }}>
        <h2 style={{ fontSize: 22, fontWeight: 700 }}>👤 Farmer Account & Identity</h2>
        <p style={{ fontSize: 14, color: "var(--text-secondary)", marginTop: 4 }}>
          Live Identity API (L0) Record, Registered Lands & Data Consent Preferences
        </p>
      </div>

      <div className="card fade-in">
        <div className="profile-header">
          <div className="profile-avatar">
            {displayName.split(" ").map((n) => n[0]).join("").slice(0, 2).toUpperCase()}
          </div>
          <div className="profile-info">
            <h2>{displayName}</h2>
            <p>
              <span>{phoneOrEmail}</span> · Farmer ID:{" "}
              <code style={{ background: "#e2e8f0", padding: "2px 6px", borderRadius: 4, fontSize: 12 }}>
                {user?.id || profile?.farmer_id}
              </code>
            </p>
          </div>
        </div>

        <div className="profile-detail">
          <span className="profile-detail-label">Status</span>
          <span className="profile-detail-value">
            <span className="status-badge healthy">🟢 Active / Registered</span>
          </span>
        </div>

        <div className="profile-detail">
          <span className="profile-detail-label">Home Region</span>
          <span className="profile-detail-value">
            Geohash: <strong>{profile?.home_region_geohash5km || "ttpkb"}</strong> ({user?.region || "Meerut, Uttar Pradesh"})
          </span>
        </div>

        <div className="profile-detail">
          <span className="profile-detail-label">Registered Lands</span>
          <span className="profile-detail-value">{plots.length} Lands Linked</span>
        </div>

        <div className="profile-detail">
          <span className="profile-detail-label">Data Sharing Consent</span>
          <span
            className="profile-detail-value"
            style={{ color: profile?.consent?.data_sharing_with_partners ? "var(--green-700)" : "var(--text-muted)" }}
          >
            {profile?.consent?.data_sharing_with_partners ? "✓ Granted for Agricultural Research & Advisory" : "✗ Denied"}
          </span>
        </div>

        <div style={{ padding: "16px 24px", display: "flex", gap: 12, borderTop: "1px solid #f3f4f6" }}>
          <button className="btn btn-secondary" onClick={handleTogglePartnerSharing}>
            Toggle Data Sharing Consent
          </button>
          <button
            type="button"
            className="btn btn-danger"
            style={{ marginLeft: "auto", display: "inline-flex", alignItems: "center", gap: 6 }}
            onClick={handleLogout}
          >
            <LogOut size={15} />
            <span>Log out</span>
          </button>
        </div>
      </div>
    </div>
  );
}
