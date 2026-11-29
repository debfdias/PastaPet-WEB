"use client";

import { ReactNode } from "react";
import { Button } from "@/components/ui/button";

interface ConfirmDialogProps {
  open: boolean;
  title: string;
  description?: ReactNode;
  confirmLabel: string;
  cancelLabel: string;
  onConfirm: () => void;
  onCancel: () => void;
  icon?: ReactNode;
}

/**
 * Small destructive-action confirmation dialog. Closes on overlay click.
 */
export default function ConfirmDialog({
  open,
  title,
  description,
  confirmLabel,
  cancelLabel,
  onConfirm,
  onCancel,
  icon,
}: ConfirmDialogProps) {
  if (!open) return null;
  return (
    <div
      className="fixed inset-0 z-[70] flex items-center justify-center bg-black/80 p-4"
      onClick={onCancel}
    >
      <div
        className="w-full max-w-sm rounded-card bg-surface p-6"
        onClick={(e) => e.stopPropagation()}
      >
        <h2 className="mb-2 font-display text-xl font-extrabold text-ink">
          {title}
        </h2>
        {description && (
          <p className="mb-5 text-sm text-muted">{description}</p>
        )}
        <div className="flex justify-end gap-2">
          <Button variant="outline" onClick={onCancel}>
            {cancelLabel}
          </Button>
          <button
            onClick={onConfirm}
            className="inline-flex cursor-pointer items-center gap-2 rounded-btn bg-coral px-4 py-2 text-sm font-extrabold text-white transition-opacity hover:opacity-90"
          >
            {icon}
            {confirmLabel}
          </button>
        </div>
      </div>
    </div>
  );
}
