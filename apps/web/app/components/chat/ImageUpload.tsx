"use client";

import { useState, useRef, useCallback, useEffect } from "react";
import { Plus, Image, Camera, FileText, X } from "lucide-react";
import { useLanguage } from "@/hooks/useLanguage";

interface ImageUploadProps {
  onImageSelected: (dataUrl: string, text?: string) => void;
  onDocumentSelected?: (fileName: string, textContent: string) => void;
}

export default function AttachmentMenu({
  onImageSelected,
  onDocumentSelected,
}: ImageUploadProps) {
  const { t } = useLanguage();
  const [isOpen, setIsOpen] = useState(false);

  const photoInputRef = useRef<HTMLInputElement>(null);
  const cameraInputRef = useRef<HTMLInputElement>(null);
  const docInputRef = useRef<HTMLInputElement>(null);
  const menuRef = useRef<HTMLDivElement>(null);

  // Close menu when clicking outside
  useEffect(() => {
    const handleOutsideClick = (e: MouseEvent) => {
      if (menuRef.current && !menuRef.current.contains(e.target as Node)) {
        setIsOpen(false);
      }
    };
    if (isOpen) {
      document.addEventListener("mousedown", handleOutsideClick);
    }
    return () => document.removeEventListener("mousedown", handleOutsideClick);
  }, [isOpen]);

  const handleImageFile = useCallback(
    (file: File) => {
      if (!file.type.startsWith("image/")) return;
      const reader = new FileReader();
      reader.onload = (e) => {
        const url = e.target?.result as string;
        if (url) onImageSelected(url);
      };
      reader.readAsDataURL(file);
      setIsOpen(false);
    },
    [onImageSelected]
  );

  const handleDocFile = useCallback(
    (file: File) => {
      const reader = new FileReader();
      reader.onload = (e) => {
        const content = typeof e.target?.result === "string" ? e.target.result : "";
        if (onDocumentSelected) {
          onDocumentSelected(file.name, content);
        } else {
          // Fallback: send note that document was attached
          onImageSelected("", `Attached document: ${file.name}`);
        }
      };
      reader.readAsText(file);
      setIsOpen(false);
    },
    [onDocumentSelected, onImageSelected]
  );

  return (
    <div className="chat-attachment-wrapper" ref={menuRef}>
      {/* Hidden Native File Inputs */}
      <input
        ref={photoInputRef}
        type="file"
        accept="image/*"
        onChange={(e) => {
          const file = e.target.files?.[0];
          if (file) handleImageFile(file);
          e.target.value = "";
        }}
        className="sr-only"
        aria-label="Upload photo"
      />
      <input
        ref={cameraInputRef}
        type="file"
        accept="image/*"
        capture="environment"
        onChange={(e) => {
          const file = e.target.files?.[0];
          if (file) handleImageFile(file);
          e.target.value = "";
        }}
        className="sr-only"
        aria-label="Take camera photo"
      />
      <input
        ref={docInputRef}
        type="file"
        accept=".pdf,.txt,.csv,.doc,.docx"
        onChange={(e) => {
          const file = e.target.files?.[0];
          if (file) handleDocFile(file);
          e.target.value = "";
        }}
        className="sr-only"
        aria-label="Upload document"
      />

      {/* Modern + Action Button */}
      <button
        type="button"
        className={`chat-composer-plus-btn ${isOpen ? "open" : ""}`}
        onClick={() => setIsOpen(!isOpen)}
        title="Add attachment or photo"
        aria-label="Add attachment"
      >
        <Plus size={18} />
      </button>

      {/* Popover Action Menu */}
      {isOpen && (
        <div className="chat-attachment-popover">
          <button
            type="button"
            className="chat-popover-item"
            onClick={() => {
              photoInputRef.current?.click();
            }}
          >
            <Image size={15} />
            <span>Upload photo</span>
          </button>

          <button
            type="button"
            className="chat-popover-item"
            onClick={() => {
              cameraInputRef.current?.click();
            }}
          >
            <Camera size={15} />
            <span>Camera</span>
          </button>

          <button
            type="button"
            className="chat-popover-item"
            onClick={() => {
              docInputRef.current?.click();
            }}
          >
            <FileText size={15} />
            <span>Upload document</span>
          </button>
        </div>
      )}
    </div>
  );
}
