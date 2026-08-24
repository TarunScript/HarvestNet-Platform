"use client";

import React from "react";
import FarmMascot from "./FarmMascot";
import { useLanguage } from "@/hooks/useLanguage";

interface FieldCreatedSuccessModalProps {
  isOpen: boolean;
  fieldName: string;
  onViewField: () => void;
}

export default function FieldCreatedSuccessModal({
  isOpen,
  fieldName,
  onViewField,
}: FieldCreatedSuccessModalProps) {
  const { t } = useLanguage();

  if (!isOpen) return null;

  return (
    <div className="field-success-modal-overlay">
      <div className="field-success-card">
        {/* Farm Mascot with Celebratory / Happy Expression */}
        <div className="field-success-mascot-wrap">
          <FarmMascot expression="happy" size={56} />
        </div>

        <h3 className="field-success-title">{t("field_added_success")}</h3>
        <p className="field-success-sub">
          {t("field_added_desc")}
        </p>

        {fieldName && (
          <div className="field-success-pill">
            <span>{fieldName}</span>
          </div>
        )}

        <button
          type="button"
          className="field-success-action-btn"
          onClick={onViewField}
        >
          {t("view_field")}
        </button>
      </div>
    </div>
  );
}
