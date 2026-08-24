"use client";

import { useState } from "react";
import { ArrowRight, ChevronLeft, Sparkles } from "lucide-react";
import LanguageSelector from "../common/LanguageSelector";
import FarmMascot from "../common/FarmMascot";
import { useLanguage } from "@/hooks/useLanguage";

export type OnboardingStep =
  | "welcome"
  | "location"
  | "drawing"
  | "completed";

interface OnboardingFlowProps {
  isOpen: boolean;
  onComplete: () => void;
  onSkip?: () => void;
  onStartFirstField: () => void;
  step?: OnboardingStep;
  setStep?: (step: OnboardingStep) => void;
  allowSkip?: boolean;
}

export default function OnboardingFlow({
  isOpen,
  onComplete,
  onSkip,
  onStartFirstField,
  step: controlledStep,
  setStep: setControlledStep,
  allowSkip = true,
}: OnboardingFlowProps) {
  const { t } = useLanguage();
  const [internalStep, setInternalStep] = useState<OnboardingStep>("welcome");

  const currentStep = controlledStep !== undefined ? controlledStep : internalStep;
  const setCurrentStep = setControlledStep || setInternalStep;

  if (!isOpen) return null;

  const handleSkipClick = (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    if (onSkip) {
      onSkip();
    }
  };

  return (
    <div className="onboarding-minimal-overlay">
      {/* Top Bar: Minimal Language Selector + Quick Skip */}
      <div className="onboarding-minimal-topbar">
        <div className="onboarding-brand-chip">
          <span className="brand-dot" />
          <span>HarvestNet</span>
        </div>
        <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
          {allowSkip && onSkip && currentStep !== "completed" && (
            <button
              type="button"
              className="onboarding-minimal-top-skip-btn"
              onClick={handleSkipClick}
              aria-label={t("skip")}
            >
              {t("skip")}
            </button>
          )}
          <LanguageSelector variant="pill" />
        </div>
      </div>

      {/* Main Centered Minimal Card */}
      <div className="onboarding-minimal-card animate-fade-in">
        {/* ══════════════════════════════════════════════════════════
            STEP 1: WELCOME
            ══════════════════════════════════════════════════════════ */}
        {currentStep === "welcome" && (
          <div className="onboarding-minimal-step">
            <div className="onboarding-mascot-box">
              <FarmMascot expression="waving" size={60} />
            </div>

            <div className="onboarding-message-box">
              <h1 className="onboarding-minimal-title">
                {t("onboarding_welcome_title")}
              </h1>
              <p className="onboarding-minimal-sub">
                {t("onboarding_welcome_sub")}
              </p>
            </div>

            <div className="onboarding-minimal-actions">
              <button
                type="button"
                className="onboarding-minimal-primary-btn"
                onClick={() => setCurrentStep("location")}
              >
                <span>{t("continue")}</span>
                <ArrowRight size={16} />
              </button>

              {allowSkip && onSkip && (
                <button
                  type="button"
                  className="onboarding-minimal-skip-btn"
                  onClick={handleSkipClick}
                  aria-label={t("skip")}
                >
                  {t("skip")}
                </button>
              )}
            </div>
          </div>
        )}

        {/* ══════════════════════════════════════════════════════════
            STEP 2: LOCATION
            ══════════════════════════════════════════════════════════ */}
        {currentStep === "location" && (
          <div className="onboarding-minimal-step">
            <div className="onboarding-mascot-box">
              <FarmMascot expression="guiding" size={60} />
            </div>

            <div className="onboarding-message-box">
              <h1 className="onboarding-minimal-title">
                {t("onboarding_location_title")}
              </h1>
              <p className="onboarding-minimal-sub">
                {t("onboarding_location_sub")}
              </p>
            </div>

            <div className="onboarding-minimal-actions">
              <button
                type="button"
                className="onboarding-minimal-primary-btn"
                onClick={() => setCurrentStep("drawing")}
              >
                <span>{t("continue")}</span>
                <ArrowRight size={16} />
              </button>

              <div className="onboarding-minimal-sub-row">
                <button
                  type="button"
                  className="onboarding-minimal-back-btn"
                  onClick={() => setCurrentStep("welcome")}
                >
                  <ChevronLeft size={16} />
                  <span>{t("back")}</span>
                </button>

                {allowSkip && onSkip && (
                  <button
                    type="button"
                    className="onboarding-minimal-skip-btn"
                    onClick={handleSkipClick}
                    aria-label={t("skip")}
                  >
                    {t("skip")}
                  </button>
                )}
              </div>
            </div>
          </div>
        )}

        {/* ══════════════════════════════════════════════════════════
            STEP 3: DRAWING
            ══════════════════════════════════════════════════════════ */}
        {currentStep === "drawing" && (
          <div className="onboarding-minimal-step">
            <div className="onboarding-mascot-box">
              <FarmMascot expression="happy" size={60} />
            </div>

            <div className="onboarding-message-box">
              <h1 className="onboarding-minimal-title">
                {t("onboarding_drawing_title")}
              </h1>
              <p className="onboarding-minimal-sub">
                {t("onboarding_drawing_sub")}
              </p>
            </div>

            <div className="onboarding-minimal-actions">
              <button
                type="button"
                className="onboarding-minimal-primary-btn"
                onClick={onStartFirstField}
              >
                <span>{t("start")}</span>
                <ArrowRight size={16} />
              </button>

              <div className="onboarding-minimal-sub-row">
                <button
                  type="button"
                  className="onboarding-minimal-back-btn"
                  onClick={() => setCurrentStep("location")}
                >
                  <ChevronLeft size={16} />
                  <span>{t("back")}</span>
                </button>

                {allowSkip && onSkip && (
                  <button
                    type="button"
                    className="onboarding-minimal-skip-btn"
                    onClick={handleSkipClick}
                    aria-label={t("skip")}
                  >
                    {t("skip")}
                  </button>
                )}
              </div>
            </div>
          </div>
        )}

        {/* ══════════════════════════════════════════════════════════
            STEP 4: COMPLETION
            ══════════════════════════════════════════════════════════ */}
        {currentStep === "completed" && (
          <div className="onboarding-minimal-step">
            <div className="onboarding-mascot-box">
              <FarmMascot expression="celebrating" size={68} />
            </div>

            <div className="onboarding-message-box">
              <h1 className="onboarding-minimal-title">
                {t("onboarding_ready_title")}
              </h1>
              <p className="onboarding-minimal-sub">
                {t("onboarding_ready_sub")}
              </p>
            </div>

            <div className="onboarding-minimal-actions">
              <button
                type="button"
                className="onboarding-minimal-primary-btn"
                onClick={onComplete}
              >
                <Sparkles size={16} />
                <span>{t("explore_farm")}</span>
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
