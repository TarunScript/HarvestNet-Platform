"use client";

/**
 * Settings page — Screen 12 in the reference UI.
 * Language, Units, Notifications, Privacy, Logout.
 */
export default function SettingsPage() {
  return (
    <div className="page-content">
      <div style={{ marginBottom: 24 }}>
        <h2 style={{ fontSize: 22, fontWeight: 700 }}>⚙️ Settings</h2>
        <p style={{ fontSize: 14, color: "var(--text-secondary)", marginTop: 4 }}>
          Customize your experience
        </p>
      </div>

      <div className="card fade-in">
        <div className="card-body" style={{ padding: 0 }}>
          <div className="profile-detail">
            <span className="profile-detail-label">🌐 Language</span>
            <select className="lang-selector" defaultValue="EN" style={{ marginLeft: "auto" }}>
              <option value="EN">English</option>
              <option value="HI">हिंदी</option>
              <option value="TA">தமிழ்</option>
              <option value="TE">తెలుగు</option>
              <option value="KN">ಕನ್ನಡ</option>
              <option value="MR">मराठी</option>
            </select>
          </div>
          <div className="profile-detail">
            <span className="profile-detail-label">📐 Units</span>
            <span className="profile-detail-value" style={{ marginLeft: "auto" }}>Metric (°C, kg, ha)</span>
          </div>
          <div className="profile-detail">
            <span className="profile-detail-label">🔔 Notifications</span>
            <span className="profile-detail-value" style={{ marginLeft: "auto", color: "var(--brand-accent)" }}>Manage preferences</span>
          </div>
          <div className="profile-detail">
            <span className="profile-detail-label">🔒 Privacy & Security</span>
            <span className="profile-detail-value" style={{ marginLeft: "auto", color: "var(--brand-accent)" }}>View</span>
          </div>
          <div className="profile-detail">
            <span className="profile-detail-label">🔑 Change Password</span>
            <span className="profile-detail-value" style={{ marginLeft: "auto", color: "var(--brand-accent)" }}>Update</span>
          </div>
          <div className="profile-detail" style={{ borderBottom: "none" }}>
            <button className="btn btn-danger" style={{ marginLeft: "auto" }}>Logout</button>
          </div>
        </div>
      </div>
    </div>
  );
}
