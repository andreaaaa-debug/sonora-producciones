"use client";

import { useEffect, useRef } from "react";
import { Spinner } from "./ui";

/**
 * Modal de confirmación accesible basado en <dialog>.
 * Se cierra con Escape, con el botón Cancelar o al pulsar fuera.
 */
export default function ConfirmDialog({
  open,
  title,
  children,
  confirmLabel = "Confirmar",
  cancelLabel = "Cancelar",
  tone = "ink", // "ink" | "danger"
  busy = false,
  onConfirm,
  onCancel,
}) {
  const ref = useRef(null);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    if (open && !el.open) el.showModal();
    if (!open && el.open) el.close();
  }, [open]);

  return (
    <dialog
      ref={ref}
      onCancel={(e) => {
        e.preventDefault();
        if (!busy) onCancel?.();
      }}
      onClick={(e) => {
        if (e.target === ref.current && !busy) onCancel?.();
      }}
      aria-labelledby="dlg-title"
      className="m-auto w-[min(32rem,calc(100%-2rem))] rounded-3xl bg-white p-0 text-ink shadow-2xl"
    >
      {open && (
        <div className="p-6 sm:p-8">
          <h2 id="dlg-title" className="text-4xl">
            {title}
          </h2>
          <div className="mt-3 text-ink/80">{children}</div>
          <div className="mt-8 flex flex-col-reverse gap-3 sm:flex-row sm:justify-end">
            <button type="button" className="btn btn-outline" onClick={onCancel} disabled={busy}>
              {cancelLabel}
            </button>
            <button
              type="button"
              className={`btn ${tone === "danger" ? "btn-rosa" : "btn-azul"}`}
              onClick={onConfirm}
              disabled={busy}
              autoFocus
            >
              {busy && <Spinner className="size-4" />}
              {confirmLabel}
            </button>
          </div>
        </div>
      )}
    </dialog>
  );
}
