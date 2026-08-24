"use client";

import { useState, useEffect } from "react";
import { X, Check } from "lucide-react";
import FarmMascot from "../common/FarmMascot";
import { useLanguage } from "@/hooks/useLanguage";

interface ContextualTipsProps {
  isActive: boolean;
  onDismissAll: () => void;
}

type TipId = "weather" | "manage_land" | "chat";

export default function ContextualTips({
  isActive,
  onDismissAll,
}: ContextualTipsProps) {
  const { t } = useLanguage();
  const [currentTipIndex, setCurrentTipIndex] = useState(0);

  const tips: { id: TipId; textKey: string; posClass: string }[] = [
    {
      id: "weather",
      textKey: "tip_weather",
      posClass: "tip-near-weather",
    },
    {
      id: "manage_land",
      textKey: "tip_manage_land",
      posClass: "tip-near-manage",
    },
    {
      id: "chat",
      textKey: "tip_chat",
      posClass: "tip-near-chat",
    },
  ];

  if (!isActive || currentTipIndex >= tips.length) return null;

  const currentTip = tips[currentTipIndex];

  const handleNextTip = () => {
    if (currentTipIndex < tips.length - 1) {
      setCurrentTipIndex((prev) => prev + 1);
    } else {
      onDismissAll();
    }
  };

  return (
    <div className="contextual-tips-backdrop" onClick={handleNextTip}>
      <div
        className={`contextual-tip-card ${currentTip.posClass}`}
        onClick={(e) => e.stopPropagation()}
      >
        <div className="contextual-tip-header">
          <FarmMascot expression="happy" size={38} />
          <div className="contextual-tip-body">
            <p className="contextual-tip-message">{t(currentTip.textKey)}</p>
          </div>
          <button
            type="button"
            className="contextual-tip-close"
            onClick={onDismissAll}
            aria-label="Dismiss tips"
          >
            <X size={14} />
          </button>
        </div>

        <div className="contextual-tip-footer">
          <span className="contextual-tip-count">
            {currentTipIndex + 1} of {tips.length}
          </span>
          <button
            type="button"
            className="contextual-tip-btn"
            onClick={handleNextTip}
          >
            <span>{currentTipIndex === tips.length - 1 ? t("got_it") : t("continue")}</span>
          </button>
        </div>
      </div>
    </div>
  );
}
