"use client";

import { useState, useRef, useEffect } from "react";
import { Globe, ChevronDown, Check } from "lucide-react";
import { useLanguage } from "@/hooks/useLanguage";
import { LanguageCode } from "@/lib/i18n";

interface LanguageSelectorProps {
  variant?: "minimal" | "pill" | "icon";
  className?: string;
}

export default function LanguageSelector({
  variant = "pill",
  className = "",
}: LanguageSelectorProps) {
  const { language, setLanguage, supportedLanguages, t } = useLanguage();
  const [isOpen, setIsOpen] = useState(false);
  const dropdownRef = useRef<HTMLDivElement>(null);

  // Close dropdown on outside click
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (
        dropdownRef.current &&
        !dropdownRef.current.contains(event.target as Node)
      ) {
        setIsOpen(false);
      }
    };
    if (isOpen) {
      document.addEventListener("mousedown", handleClickOutside);
    }
    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
    };
  }, [isOpen]);

  const currentOption =
    supportedLanguages.find((l) => l.code === language) || supportedLanguages[0];

  const handleSelect = (code: LanguageCode) => {
    setLanguage(code);
    setIsOpen(false);
  };

  return (
    <div className={`lang-selector-container ${className}`} ref={dropdownRef}>
      <button
        type="button"
        className={`lang-selector-btn ${variant} ${isOpen ? "is-active" : ""}`}
        onClick={() => setIsOpen(!isOpen)}
        aria-label="Change language"
        aria-expanded={isOpen}
      >
        <Globe size={15} className="lang-globe-icon" />
        <span className="lang-current-label">{currentOption.nativeName}</span>
        <ChevronDown size={13} className={`lang-chevron ${isOpen ? "rotate" : ""}`} />
      </button>

      {isOpen && (
        <div className="lang-dropdown-menu">
          <div className="lang-dropdown-header">
            <span>{t("language_select") || "Select Language"}</span>
          </div>
          <div className="lang-dropdown-list">
            {supportedLanguages.map((opt) => {
              const isSelected = opt.code === language;
              return (
                <button
                  key={opt.code}
                  type="button"
                  className={`lang-option-row ${isSelected ? "is-selected" : ""}`}
                  onClick={() => handleSelect(opt.code)}
                >
                  <div className="lang-option-text">
                    <span className="lang-native-name">{opt.nativeName}</span>
                    <span className="lang-english-name">{opt.name}</span>
                  </div>
                  {isSelected && <Check size={14} className="lang-check-icon" />}
                </button>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
}
