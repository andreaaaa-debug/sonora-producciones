"use client";

import { useEffect, useState } from "react";
import ConfirmDialog from "@/components/ConfirmDialog";
import Modal from "@/components/Modal";
import { useAdmin } from "@/components/admin/useAdmin";
import { Alert, EmptyState, ErrorState, Field, Icon, LoadingBlock, Spinner } from "@/components/ui";
import { ApiError, detallesDeError } from "@/lib/api";
import { isUnsupported } from "@/lib/endpoints";
import { formatDate, todayISO } from "@/lib/format";
import {
  createPromotion,
  deletePromotion,
  listPromotions,
  promotionStatus,
  updatePromotion,
} from "@/lib/promotions";
import { useAsync } from "@/lib/useAsync";

const blank = { name: "", description: "", code: "", discountPercent: "", validFrom: "", validTo: "", active: true };
const CODE_RE = /^[A-Za-z0-9_-]+$/;

function validate(v) {
  const e = {};
  const name = v.name.trim();
  if (!name) e.name = "Escribe un nombre.";
  else if (name.length > 150) e.name = "Máximo 150 caracteres.";
  if (v.description.length > 2000) e.description = "Máximo 2000 caracteres.";
  const code = v.code.trim();
  if (code.length < 3 || code.length > 30) e.code = "Entre 3 y 30 caracteres.";
  else if (!CODE_RE.test(code)) e.code = "Solo letras, números, guion y guion bajo (sin espacios).";
  const d = Number(v.discountPercent);
  if (v.discountPercent === "" || !Number.isInteger(d) || d < 1 || d > 100) e.discountPercent = "Número entero entre 1 y 100.";
  if (!v.validFrom) e.validFrom = "Indica desde cuándo rige.";
  if (!v.validTo) e.validTo = "Indica hasta cuándo rige.";
  else if (v.validFrom && v.validTo < v.validFrom) e.validTo = "No puede ser anterior al inicio.";
  return e;
}

const TONES = { on: "bg-azul text-white", soon: "bg-ink/10 text-ink", off: "bg-ink text-white" };

export default function PromocionesPage() {
  const { token, handleAuthError } = useAdmin();
  const state = useAsync(() => listPromotions(token), [token]);
  const today = todayISO();

  const [editing, setEditing] = useState(null); // null | "new" | promoción
  const [toDelete, setToDelete] = useState(null);
  const [deleting, setDeleting] = useState(false);
  const [notice, setNotice] = useState(null);

  useEffect(() => {
    if (state.status === "error") handleAuthError(state.error);
  }, [state.status, state.error, handleAuthError]);

  async function confirmDelete() {
    setDeleting(true);
    try {
      await deletePromotion(token, toDelete.id);
      state.mutate((list) => list.filter((p) => p.id !== toDelete.id));
      setNotice({ tone: "success", text: `Promoción “${toDelete.name}” eliminada.` });
    } catch (err) {
      if (handleAuthError(err)) return;
      setNotice({ tone: "error", text: `No se eliminó “${toDelete.name}”. ${err.message}` });
    } finally {
      setDeleting(false);
      setToDelete(null);
    }
  }

  const promos = state.data || [];

  return (
    <div>
      <header className="flex flex-wrap items-end justify-between gap-4">
        <h1 className="text-[clamp(2.8rem,6vw,4.5rem)]">Promociones</h1>
        {state.status === "ready" && (
          <button type="button" className="btn btn-lg btn-azul" onClick={() => setEditing("new")}>
            <Icon name="plus" className="size-5" />
            Nueva promoción
          </button>
        )}
      </header>

      {notice && (
        <Alert tone={notice.tone} className="mt-5">
          {notice.text}
        </Alert>
      )}

      {state.status === "loading" && <LoadingBlock label="Cargando promociones…" />}
      {state.status === "error" && (
        <div className="mt-6">
          <ErrorState onRetry={state.reload}>{state.error?.message}</ErrorState>
        </div>
      )}

      {state.status === "ready" &&
        (promos.length === 0 ? (
          <div className="mt-6">
            <EmptyState title="No hay promociones registradas">Crea la primera para que aparezca aquí y en el sitio público.</EmptyState>
          </div>
        ) : (
          <ul className="mt-6 grid gap-4 md:grid-cols-2">
            {promos.map((p) => {
              const st = promotionStatus(p, today);
              return (
                <li key={p.id} className="flex flex-col rounded-3xl border border-ink/10 bg-white p-6">
                  <div className="flex items-start justify-between gap-4">
                    <div className="min-w-0">
                      <h2 className="text-3xl">{p.name}</h2>
                      <p className="mt-1 inline-block rounded-lg border-2 border-dashed border-ink/40 px-2.5 py-0.5 font-display text-2xl tracking-wide">
                        {p.code}
                      </p>
                    </div>
                    <span className="shrink-0 rounded-2xl bg-rosa px-3 py-1.5 font-display text-4xl leading-none text-ink">
                      {p.discountPercent}%
                    </span>
                  </div>
                  {p.description && <p className="mt-3 text-ink/75">{p.description}</p>}
                  <dl className="mt-4 grid grid-cols-2 gap-3 text-sm">
                    <div>
                      <dt className="text-ink/60">Vigencia</dt>
                      <dd className="font-semibold">
                        {p.validFrom ? formatDate(p.validFrom) : "–"} al {p.validTo ? formatDate(p.validTo) : "–"}
                      </dd>
                    </div>
                    <div>
                      <dt className="text-ink/60">Estado</dt>
                      <dd>
                        <span className={`inline-flex rounded-full px-2.5 py-1 text-xs font-semibold ${TONES[st.tone]}`}>{st.label}</span>
                      </dd>
                    </div>
                  </dl>
                  <div className="mt-5 flex gap-2 border-t border-ink/10 pt-4">
                    <button type="button" className="btn btn-outline btn-sm" onClick={() => setEditing(p)}>
                      <Icon name="edit" className="size-4" />
                      Editar
                    </button>
                    <button type="button" className="btn btn-outline btn-sm text-rosa" onClick={() => setToDelete(p)}>
                      <Icon name="trash" className="size-4" />
                      Eliminar
                    </button>
                  </div>
                </li>
              );
            })}
          </ul>
        ))}

      <PromotionModal
        key={editing === "new" ? "new" : editing?.id ?? "closed"}
        editing={editing}
        onClose={() => setEditing(null)}
        onSave={async (values) => {
          const isNew = editing === "new";
          await (isNew ? createPromotion(token, values) : updatePromotion(token, editing, values));
          setEditing(null);
          setNotice({ tone: "success", text: isNew ? `Promoción “${values.name.trim()}” creada.` : "Cambios guardados." });
          state.reload();
        }}
        onAuthError={handleAuthError}
      />

      <ConfirmDialog
        open={Boolean(toDelete)}
        title="¿Eliminar promoción?"
        confirmLabel="Sí, eliminar"
        tone="danger"
        busy={deleting}
        onConfirm={confirmDelete}
        onCancel={() => setToDelete(null)}
      >
        <p>
          Vas a eliminar <strong>{toDelete?.name}</strong> ({toDelete?.code}). Esta acción no se puede deshacer.
        </p>
      </ConfirmDialog>
    </div>
  );
}

function PromotionModal({ editing, onClose, onSave, onAuthError }) {
  const initial =
    editing && editing !== "new"
      ? {
          name: editing.name,
          description: editing.description,
          code: editing.code,
          discountPercent: editing.discountPercent,
          validFrom: editing.validFrom,
          validTo: editing.validTo,
          active: editing.active ?? true,
        }
      : blank;
  const [v, setV] = useState(initial);
  const [errors, setErrors] = useState({});
  const [submitted, setSubmitted] = useState(false);
  const [serverError, setServerError] = useState(null);
  const [busy, setBusy] = useState(false);

  function update(patch) {
    const next = { ...v, ...patch };
    setV(next);
    if (submitted) setErrors((prev) => ({ ...validate(next), ...(prev.codeServer && patch.code === undefined ? { code: prev.code, codeServer: true } : {}) }));
  }

  async function submit(e) {
    e.preventDefault();
    setSubmitted(true);
    const errs = validate(v);
    setErrors(errs);
    setServerError(null);
    if (Object.keys(errs).length) {
      requestAnimationFrame(() => document.querySelector('dialog [aria-invalid="true"]')?.focus());
      return;
    }
    setBusy(true);
    try {
      await onSave(v);
    } catch (err) {
      if (onAuthError(err)) return;
      if (err instanceof ApiError && err.status === 409) {
        // Error documentado: código repetido.
        setErrors({ code: "Ya existe una promoción con este código. Usa otro.", codeServer: true });
        requestAnimationFrame(() => document.getElementById("p-code")?.focus());
      } else {
        setServerError({
          message: isUnsupported(err) ? "La API no admite esta operación sobre promociones." : err.message,
          details: detallesDeError(err),
        });
      }
      setBusy(false);
    }
  }

  const a = (k) => ({ "aria-invalid": Boolean(errors[k]), "aria-describedby": errors[k] ? `p-${k}-error` : undefined });

  return (
    <Modal open={Boolean(editing)} title={editing === "new" ? "Nueva promoción" : "Editar promoción"} onClose={busy ? undefined : onClose}>
      <form onSubmit={submit} noValidate className="space-y-4">
        <Field id="p-name" label="Nombre" required error={errors.name}>
          <input id="p-name" className="input" maxLength={150} value={v.name} onChange={(e) => update({ name: e.target.value })} {...a("name")} />
        </Field>
        <Field id="p-code" label="Código" required hint="3 a 30 caracteres. Se guarda en mayúsculas." error={errors.code}>
          <input id="p-code" className="input uppercase" maxLength={30} autoCapitalize="characters" value={v.code} onChange={(e) => update({ code: e.target.value })} {...a("code")} />
        </Field>
        <Field id="p-description" label="Descripción" error={errors.description}>
          <textarea id="p-description" className="input" maxLength={2000} value={v.description} onChange={(e) => update({ description: e.target.value })} {...a("description")} />
        </Field>
        <Field id="p-discountPercent" label="Descuento (%)" required error={errors.discountPercent}>
          <input id="p-discountPercent" type="number" min="1" max="100" step="1" inputMode="numeric" className="input" value={v.discountPercent} onChange={(e) => update({ discountPercent: e.target.value })} {...a("discountPercent")} />
        </Field>
        <div className="grid gap-4 sm:grid-cols-2">
          <Field id="p-validFrom" label="Válida desde" required error={errors.validFrom}>
            <input id="p-validFrom" type="date" className="input" value={v.validFrom} onChange={(e) => update({ validFrom: e.target.value })} {...a("validFrom")} />
          </Field>
          <Field id="p-validTo" label="Válida hasta" required error={errors.validTo}>
            <input id="p-validTo" type="date" className="input" value={v.validTo} min={v.validFrom || undefined} onChange={(e) => update({ validTo: e.target.value })} {...a("validTo")} />
          </Field>
        </div>
        <label className="flex cursor-pointer items-center gap-3">
          <input type="checkbox" className="size-5 accent-azul" checked={v.active} onChange={(e) => update({ active: e.target.checked })} />
          <span className="font-semibold">Promoción activa</span>
        </label>

        {serverError && (
          <Alert tone="error" title="No se guardó la promoción">
            {serverError.message}
            {serverError.details?.length > 0 && (
              <ul className="mt-1 list-disc pl-5">
                {serverError.details.map((d) => (
                  <li key={d}>{d}</li>
                ))}
              </ul>
            )}
          </Alert>
        )}

        <div className="flex flex-col-reverse gap-3 pt-2 sm:flex-row sm:justify-end">
          <button type="button" className="btn btn-outline" onClick={onClose} disabled={busy}>
            Cancelar
          </button>
          <button type="submit" className="btn btn-azul" disabled={busy}>
            {busy && <Spinner className="size-4" />}
            {busy ? "Guardando…" : "Guardar"}
          </button>
        </div>
      </form>
    </Modal>
  );
}
