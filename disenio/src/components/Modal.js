"use client";

import { useEffect, useId, useRef } from "react";
import { Icon } from "./ui";

/** Modal accesible (<dialog>) para formularios y asistentes dentro del panel. */
export default function Modal({ open, title, onClose, children, size = "md" }) {
  const ref = useRef(null);
  const titleId = useId();

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    if (open && !el.open) el.showModal();
    if (!open && el.open) el.close();
  }, [open]);

  const width = size === "lg" ? "min(44rem,calc(100%-2rem))" : "min(32rem,calc(100%-2rem))";

  return (
    <dialog
      ref={ref}
      aria-labelledby={titleId}
      onCancel={(e) => {
        e.preventDefault();
        onClose?.();
      }}
      onClick={(e) => e.target === ref.current && onClose?.()}
      style={{ width }}
      className="m-auto max-h-[92vh] overflow-y-auto rounded-3xl bg-white p-0 text-ink shadow-2xl"
    >
      {open && (
        <div className="p-6 sm:p-8">
          <div className="flex items-start justify-between gap-4">
            <h2 id={titleId} className="text-4xl">
              {title}
            </h2>
            <button type="button" onClick={onClose} aria-label="Cerrar" className="btn btn-ghost -mr-2 -mt-1 size-10 !min-h-0 !p-0">
              <Icon name="close" />
            </button>
          </div>
          <div className="mt-4">{children}</div>
        </div>
      )}
    </dialog>
  );
}
