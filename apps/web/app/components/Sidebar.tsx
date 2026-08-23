"use client";

import { useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";

const navItems = [
  { href: "/dashboard", label: "Dashboard", icon: "🏠" },
  { href: "/field-overview", label: "Field Overview", icon: "🌾" },
  { href: "/advisory", label: "AI Advisory", icon: "🤖" },
  { href: "/diagnosis", label: "Disease Diagnose", icon: "🔬" },
  { href: "/weather", label: "Weather & Climate", icon: "🌤️" },
  { href: "/soil-health", label: "Soil Health", icon: "🧪" },
  { href: "/alerts", label: "Alerts & Notifications", icon: "🔔" },
  { href: "/knowledge", label: "Knowledge Hub", icon: "📚" },
  { href: "/network", label: "Network & Partners", icon: "🤝" },
];

const bottomNav = [
  { href: "/profile", label: "Profile", icon: "👤" },
  { href: "/settings", label: "Settings", icon: "⚙️" },
];

export default function Sidebar() {
  const pathname = usePathname();
  const [isOpen, setIsOpen] = useState(false);

  return (
    <>
      {/* Mobile toggle */}
      <button
        className="fixed top-3 left-3 z-[60] p-2 bg-[var(--brand-primary)] text-white rounded-lg lg:hidden"
        onClick={() => setIsOpen(!isOpen)}
        aria-label="Toggle menu"
      >
        {isOpen ? "✕" : "☰"}
      </button>

      {/* Overlay */}
      {isOpen && (
        <div
          className="fixed inset-0 bg-black/30 z-40 lg:hidden"
          onClick={() => setIsOpen(false)}
        />
      )}

      <aside className={`sidebar ${isOpen ? "open" : ""}`}>
        <div className="sidebar-logo">
          <span style={{ fontSize: 28 }}>🌿</span>
          <div>
            <h1>HARVESTNET</h1>
            <p>Agri Intelligence Platform</p>
          </div>
        </div>

        <nav className="sidebar-nav">
          {navItems.map((item) => (
            <Link
              key={item.href}
              href={item.href}
              className={`nav-item ${pathname === item.href || (item.href === "/dashboard" && pathname === "/") ? "active" : ""}`}
              onClick={() => setIsOpen(false)}
            >
              <span className="nav-icon">{item.icon}</span>
              {item.label}
            </Link>
          ))}
        </nav>

        <div className="sidebar-bottom">
          {bottomNav.map((item) => (
            <Link
              key={item.href}
              href={item.href}
              className={`nav-item ${pathname === item.href ? "active" : ""}`}
              onClick={() => setIsOpen(false)}
            >
              <span className="nav-icon">{item.icon}</span>
              {item.label}
            </Link>
          ))}
        </div>
      </aside>
    </>
  );
}
