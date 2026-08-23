"use client";

/**
 * Knowledge Hub page — Screen 9 in the reference UI.
 * Articles, guides, farming tips.
 */
export default function KnowledgePage() {
  const categories = ["All", "Crops", "Soil", "Pest & Disease", "Farming Tips"];
  const articles = [
    { title: "How to Improve Soil Health", time: "5 min read", emoji: "🌱" },
    { title: "Integrated Pest Management", time: "7 min read", emoji: "🐛" },
    { title: "Water Management Techniques", time: "6 min read", emoji: "💧" },
    { title: "Organic Farming Basics", time: "8 min read", emoji: "🌿" },
    { title: "Crop Rotation Benefits", time: "4 min read", emoji: "🔄" },
    { title: "Soil Testing Guide", time: "6 min read", emoji: "🧪" },
  ];

  return (
    <div className="page-content">
      <div style={{ marginBottom: 24 }}>
        <h2 style={{ fontSize: 22, fontWeight: 700 }}>📚 Knowledge Hub</h2>
        <p style={{ fontSize: 14, color: "var(--text-secondary)", marginTop: 4 }}>
          Learn and grow with expert resources
        </p>
      </div>

      {/* Search */}
      <div style={{ marginBottom: 20 }}>
        <input className="form-input" placeholder="🔍 Search articles, videos, guides..." style={{ maxWidth: 500 }} />
      </div>

      {/* Categories */}
      <div style={{ display: "flex", gap: 8, marginBottom: 24 }}>
        {categories.map((cat, i) => (
          <button
            key={cat}
            className={i === 0 ? "btn btn-primary" : "btn btn-outline"}
            style={{ fontSize: 12, padding: "6px 14px" }}
          >
            {cat}
          </button>
        ))}
      </div>

      {/* Articles Grid */}
      <div style={{ display: "grid", gridTemplateColumns: "repeat(3, 1fr)", gap: 16 }}>
        {articles.map((article, i) => (
          <div key={i} className="card fade-in" style={{ cursor: "pointer", animationDelay: `${i * 0.05}s` }}>
            <div style={{
              height: 140,
              background: `linear-gradient(135deg, hsl(${120 + i * 30}, 40%, 35%) 0%, hsl(${140 + i * 30}, 45%, 50%) 100%)`,
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              fontSize: 48,
              borderRadius: "12px 12px 0 0",
            }}>
              {article.emoji}
            </div>
            <div className="card-body" style={{ padding: "12px 16px" }}>
              <h4 style={{ fontSize: 14, fontWeight: 600, marginBottom: 4 }}>{article.title}</h4>
              <p style={{ fontSize: 12, color: "var(--text-muted)" }}>{article.time}</p>
            </div>
          </div>
        ))}
      </div>

      <div style={{ textAlign: "center", marginTop: 24 }}>
        <a style={{ fontSize: 14, color: "var(--brand-accent)", fontWeight: 500, cursor: "pointer" }}>
          View All Resources →
        </a>
      </div>
    </div>
  );
}
