'use client';

import * as React from "react";
import { cn } from "@/lib/utils";
import { X } from "lucide-react";

export interface ModalProps {
  isOpen: boolean;
  onClose: () => void;
  title?: string;
  description?: string;
  children: React.ReactNode;
  maxWidth?: "sm" | "md" | "lg" | "xl" | "2xl";
  surface?: "light" | "dark";
}

export function Modal({
  isOpen,
  onClose,
  title,
  description,
  children,
  maxWidth = "lg",
  surface = "light",
}: ModalProps) {
  React.useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    if (isOpen) {
      document.body.style.overflow = "hidden";
      window.addEventListener("keydown", handleKeyDown);
    }
    return () => {
      document.body.style.overflow = "unset";
      window.removeEventListener("keydown", handleKeyDown);
    };
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  const headingId = title ? "edc-modal-title" : undefined;

  const maxWidths = {
    sm: "max-w-sm",
    md: "max-w-md",
    lg: "max-w-lg",
    xl: "max-w-xl",
    "2xl": "max-w-2xl",
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 sm:p-6 overflow-y-auto">
      {/* Backdrop */}
      <div
        className="fixed inset-0 bg-black/75 backdrop-blur-md transition-opacity"
        onClick={onClose}
        aria-hidden="true"
      />

      {/* Modal Dialog Content */}
      <div
        data-surface={surface}
        className={cn(
          "relative w-full rounded-2xl shadow-2xl p-6 z-10 max-h-[90vh] overflow-y-auto",
          surface === "dark"
            ? "border border-white/15 bg-[#102F35] text-white"
            : "border border-[#E2E8F0] bg-white text-[#15191A]",
          maxWidths[maxWidth]
        )}
        role="dialog"
        aria-modal="true"
        aria-labelledby={headingId}
      >
        <button
          type="button"
          onClick={onClose}
          className={cn(
            "absolute right-4 top-4 p-2 rounded-full transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-[#65A88A]",
            surface === "dark"
              ? "text-white/70 hover:text-white hover:bg-white/10"
              : "text-slate-500 hover:text-[#15191A] hover:bg-slate-100"
          )}
          aria-label="Close dialog"
        >
          <X className="h-5 w-5" />
        </button>

        {(title || description) && (
          <div className="mb-5 pr-8">
            {title && (
              <h3
                id={headingId}
                className={cn(
                  "text-xl font-semibold font-heading",
                  surface === "dark" ? "text-white" : "text-[#15191A]"
                )}
              >
                {title}
              </h3>
            )}
            {description && (
              <p
                className={cn(
                  "text-sm mt-1",
                  surface === "dark" ? "text-[#F5F2E9]/80" : "text-[#424B4D]"
                )}
              >
                {description}
              </p>
            )}
          </div>
        )}

        <div>{children}</div>
      </div>
    </div>
  );
}
