"use client";

import { useState } from "react";
import { Eye, EyeOff, AlertCircle } from "lucide-react";
import LanguageSelector from "../common/LanguageSelector";
import FarmMascot from "../common/FarmMascot";
import { useLanguage } from "@/hooks/useLanguage";
import { AuthUser } from "@/hooks/useAuth";

interface AuthModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSuccess: (user: AuthUser) => void;
  login: (data: { phoneOrEmail: string; password?: string; name?: string; country?: string }) => AuthUser;
  signup: (data: { name: string; phoneOrEmail: string; password?: string; country?: string; region?: string }) => Promise<AuthUser>;
}

export default function AuthModal({
  isOpen,
  onClose,
  onSuccess,
  login,
  signup,
}: AuthModalProps) {
  const { t } = useLanguage();
  const [mode, setMode] = useState<"login" | "signup">("login");
  const [phoneOrEmail, setPhoneOrEmail] = useState("");
  const [password, setPassword] = useState("");
  const [name, setName] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [errorCode, setErrorCode] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  if (!isOpen) return null;

  const validateInputs = (): string | null => {
    const rawInput = phoneOrEmail.trim();
    const rawPass = password.trim();

    if (mode === "signup" && !name.trim()) {
      return t("auth_enter_name");
    }

    if (!rawInput) {
      return t("auth_enter_email_or_phone");
    }

    // If user entered something with @, check email format
    if (rawInput.includes("@")) {
      const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
      if (!emailRegex.test(rawInput)) {
        return t("auth_enter_valid_email");
      }
    }

    if (!rawPass) {
      return t("auth_enter_password");
    }

    if (mode === "signup" && rawPass.length < 6) {
      return t("auth_password_too_short");
    }

    return null;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMessage(null);
    setErrorCode(null);

    const validationErr = validateInputs();
    if (validationErr) {
      setErrorMessage(validationErr);
      return;
    }

    setIsSubmitting(true);

    try {
      if (mode === "login") {
        const u = login({
          phoneOrEmail: phoneOrEmail.trim(),
          password: password.trim(),
        });
        onSuccess(u);
        onClose();
      } else {
        const u = await signup({
          name: name.trim(),
          phoneOrEmail: phoneOrEmail.trim(),
          password: password.trim(),
          country: "India",
          region: "Meerut District",
        });
        onSuccess(u);
        onClose();
      }
    } catch (err: any) {
      const code = err?.code || "AUTH_ERROR";
      let message = err?.message || t("error");
      if (code === "ACCOUNT_NOT_FOUND") message = t("auth_account_not_found");
      else if (code === "INCORRECT_PASSWORD") message = t("auth_incorrect_password");
      else if (code === "ACCOUNT_EXISTS") message = t("auth_account_exists");
      else if (code === "EMPTY_IDENTIFIER") message = t("auth_enter_email_or_phone");
      else if (code === "EMPTY_PASSWORD") message = t("auth_enter_password");
      else if (code === "EMPTY_NAME") message = t("auth_enter_name");
      else if (code === "PASSWORD_TOO_SHORT") message = t("auth_password_too_short");

      setErrorMessage(message);
      setErrorCode(code);
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleSwitchMode = (targetMode: "login" | "signup") => {
    setMode(targetMode);
    setErrorMessage(null);
    setErrorCode(null);
  };

  return (
    <div className="auth-minimal-overlay">
      {/* Top Bar: Minimal Language Selector */}
      <div className="auth-minimal-topbar">
        <div className="auth-brand-chip">
          <span className="brand-dot" />
          <span>HarvestNet</span>
        </div>
        <LanguageSelector variant="pill" />
      </div>

      {/* Main Centered Minimal Card */}
      <div className="auth-minimal-card animate-fade-in">
        {/* Friendly Mascot Visual Near Top */}
        <div className="auth-mascot-header">
          <FarmMascot
            expression={mode === "login" ? "waving" : "guiding"}
            size={54}
          />
        </div>

        {/* Clean Headline */}
        <h1 className="auth-minimal-title">
          {mode === "login" ? t("auth_welcome_back") : t("auth_create_farm")}
        </h1>

        {/* Inline Error Message */}
        {errorMessage && (
          <div className="auth-inline-error">
            <AlertCircle size={14} className="error-icon" />
            <span className="error-text">{errorMessage}</span>
            {errorCode === "ACCOUNT_EXISTS" && (
              <button
                type="button"
                className="error-action-link"
                onClick={() => handleSwitchMode("login")}
              >
                {t("auth_sign_in_instead")}
              </button>
            )}
          </div>
        )}

        {/* Minimal Form */}
        <form onSubmit={handleSubmit} className="auth-minimal-form">
          {mode === "signup" && (
            <div className="auth-minimal-field">
              <input
                type="text"
                className="auth-minimal-input"
                placeholder={t("auth_name")}
                value={name}
                onChange={(e) => {
                  setName(e.target.value);
                  if (errorMessage) setErrorMessage(null);
                }}
                disabled={isSubmitting}
                autoFocus
                autoComplete="name"
              />
            </div>
          )}

          <div className="auth-minimal-field">
            <input
              type="text"
              className="auth-minimal-input"
              placeholder={t("auth_email_or_phone")}
              value={phoneOrEmail}
              onChange={(e) => {
                setPhoneOrEmail(e.target.value);
                if (errorMessage) setErrorMessage(null);
              }}
              disabled={isSubmitting}
              autoFocus={mode === "login"}
              autoComplete="username"
            />
          </div>

          <div className="auth-minimal-field password-field-wrapper">
            <input
              type={showPassword ? "text" : "password"}
              className="auth-minimal-input with-toggle"
              placeholder={t("auth_password")}
              value={password}
              onChange={(e) => {
                setPassword(e.target.value);
                if (errorMessage) setErrorMessage(null);
              }}
              disabled={isSubmitting}
              autoComplete={mode === "login" ? "current-password" : "new-password"}
            />
            <button
              type="button"
              className="password-toggle-btn"
              onClick={() => setShowPassword(!showPassword)}
              tabIndex={-1}
              aria-label={showPassword ? "Hide password" : "Show password"}
            >
              {showPassword ? <EyeOff size={16} /> : <Eye size={16} />}
            </button>
          </div>

          <button
            type="submit"
            className="auth-minimal-submit-btn"
            disabled={isSubmitting}
          >
            {isSubmitting
              ? mode === "login"
                ? t("auth_signing_in")
                : t("auth_creating_account")
              : mode === "login"
              ? t("auth_sign_in")
              : t("auth_sign_up")}
          </button>
        </form>

        {/* Clean Secondary Action At Bottom */}
        <div className="auth-minimal-footer">
          <span className="auth-footer-label">
            {mode === "login"
              ? t("auth_dont_have_account")
              : t("auth_already_have_account")}
          </span>
          <button
            type="button"
            className="auth-footer-toggle-btn"
            onClick={() => handleSwitchMode(mode === "login" ? "signup" : "login")}
            disabled={isSubmitting}
          >
            {mode === "login" ? t("auth_sign_up") : t("auth_sign_in")}
          </button>
        </div>
      </div>
    </div>
  );
}
