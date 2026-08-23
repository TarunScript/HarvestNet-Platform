"use client";

/**
 * Network & Partners page — Screen 10 in the reference UI.
 * Partner logos + regional KVK offices.
 */
export default function NetworkPage() {
  const partners = [
    { name: "IIT Delhi", role: "Smart Farming", emoji: "🏛️" },
    { name: "ICAR", role: "Indian Council of Agricultural Research", emoji: "🌾" },
    { name: "Krishi Vigyan Kendra", role: "Extension Network", emoji: "🎓" },
    { name: "AgGateway", role: "Global Partner", emoji: "🌍" },
  ];

  const kvks = [
    { name: "Meerut KVK", distance: "2.3 km away" },
    { name: "Muzaffarnagar KVK", distance: "18.8 km away" },
    { name: "Saharanpur KVK", distance: "33.1 km away" },
  ];

  return (
    <div className="page-content">
      <div style={{ marginBottom: 24 }}>
        <h2 style={{ fontSize: 22, fontWeight: 700 }}>🤝 Network & Partners</h2>
        <p style={{ fontSize: 14, color: "var(--text-secondary)", marginTop: 4 }}>
          Connect. Collaborate. Grow Together.
        </p>
      </div>

      {/* Partners */}
      <div className="card fade-in" style={{ marginBottom: 24 }}>
        <div className="card-header">
          <h3>Our Partners</h3>
        </div>
        <div className="card-body">
          <div style={{ display: "grid", gridTemplateColumns: "repeat(4, 1fr)", gap: 16 }}>
            {partners.map((p, i) => (
              <div key={i} style={{ textAlign: "center", padding: 20, background: "#f9fafb", borderRadius: 12 }}>
                <div style={{ fontSize: 36, marginBottom: 8 }}>{p.emoji}</div>
                <h4 style={{ fontSize: 14, fontWeight: 700 }}>{p.name}</h4>
                <p style={{ fontSize: 12, color: "var(--text-muted)", marginTop: 4 }}>{p.role}</p>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Regional KVK */}
      <div className="card fade-in" style={{ animationDelay: "0.1s" }}>
        <div className="card-header">
          <h3>Regional Agri Offices</h3>
        </div>
        <div className="card-body">
          <div style={{ display: "grid", gridTemplateColumns: "repeat(3, 1fr)", gap: 16 }}>
            {kvks.map((k, i) => (
              <div key={i} style={{ padding: 20, border: "1px solid var(--border-color)", borderRadius: 12, textAlign: "center" }}>
                <div style={{ fontSize: 24, marginBottom: 8 }}>📍</div>
                <h4 style={{ fontSize: 14, fontWeight: 600 }}>{k.name}</h4>
                <p style={{ fontSize: 12, color: "var(--text-muted)", marginTop: 4 }}>{k.distance}</p>
                <button className="btn btn-secondary" style={{ marginTop: 12, fontSize: 12, padding: "6px 14px" }}>
                  Contact
                </button>
              </div>
            ))}
          </div>

          <div style={{ textAlign: "center", marginTop: 20 }}>
            <button className="btn btn-primary">Explore All Partners →</button>
          </div>
        </div>
      </div>
    </div>
  );
}
