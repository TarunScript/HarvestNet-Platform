"use client";

import React from "react";
import { useRouter } from "next/navigation";
import { ArrowLeft, Menu } from "lucide-react";
import Link from "next/link";
import LanguageSelector from "./LanguageSelector";
import { useLanguage } from "@/hooks/useLanguage";
import { useAuth } from "@/hooks/useAuth";

interface PageShellProps {
  title: string;
  subtitle?: string;
  action?: React.ReactNode;
  backHref?: string;
  backLabel?: string;
  children: React.ReactNode;
  className?: string;
}

export default function PageShell({
  title,
  subtitle,
  action,
  backHref = "/",
  backLabel,
  children,
  className = "",
}: PageShellProps) {
  const router = useRouter();
  const { t } = useLanguage();
  const { user } = useAuth();

  const displayName = user?.name || "Arjun Kumar";
  const initials = displayName
    .split(" ")
    .map((n) => n[0])
    .join("")
    .slice(0, 2)
    .toUpperCase() || "AK";

  return (
    <div className={`app-page-root ${className}`}>
      {/* 1. Shared Minimal Google-Style Topbar */}
      <header className="app-page-topbar">
        <div className="app-topbar-left">
          <Link
            href={backHref}
            className="app-back-btn"
            aria-label={backLabel || t("back")}
          >
            <ArrowLeft size={16} />
            <span className="app-back-text">{backLabel || t("back")}</span>
          </Link>
        </div>

        <div className="app-topbar-center">
          <Link href="/" className="app-brand-chip">
            <span className="brand-dot" />
            <span className="brand-title-text">HarvestNet</span>
          </Link>
        </div>

        <div className="app-topbar-right">
          <LanguageSelector variant="pill" />
          <Link href="/account" className="app-user-avatar-btn" title={t("account_title")}>
            <span>{initials}</span>
          </Link>
        </div>
      </header>

      {/* 2. Main Centered Page Content Container */}
      <main className="app-page-container animate-fade-in">
        {/* Page Heading Section with Intentional Rhythm */}
        <div className="app-page-heading-row">
          <div className="app-page-heading-text">
            <h1 className="app-page-title">{title}</h1>
            {subtitle && <p className="app-page-subtitle">{subtitle}</p>}
          </div>
          {action && <div className="app-page-heading-action">{action}</div>}
        </div>

        {/* Primary Content Flow */}
        <div className="app-page-content">
          {children}
        </div>
      </main>
    </div>
  );
}
